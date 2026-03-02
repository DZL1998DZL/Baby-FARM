import random
from datetime import datetime, timedelta
import traceback

class WindService:
    def __init__(self):
        self.is_connected = False
        self.use_mock = False
        try:
            from WindPy import w
            self.w = w
            # start WindPy
            self.w.start(waitTime=60)
            if self.w.isconnected():
                self.is_connected = True
                print("WindPy connected successfully.")
            else:
                print("WindPy failed to connect. Falling back to mock data.")
                self.use_mock = True
        except ImportError:
            print("WindPy not installed. Falling back to mock data.")
            self.use_mock = True
        except Exception as e:
            print(f"Error starting WindPy: {e}. Falling back to mock data.")
            traceback.print_exc()
            self.use_mock = True

    def get_stock_history(self, ticker: str, start_date: str, end_date: str):
        if self.use_mock or not self.is_connected:
            return self._generate_mock_history(ticker, start_date, end_date)
        
        try:
            # 实际上由于Wind API可能断开，或者在Mac上虽然通过了import但调用失败，这里加一层保护
            error_code, data = self.w.wsd(ticker, "close,volume", start_date, end_date, "", usedf=True)
            if error_code != 0:
                print(f"Wind WSd Error: {error_code}, generating mock data.")
                return self._generate_mock_history(ticker, start_date, end_date)
            
            # Format dataframe to list of dicts for Echarts
            # data is a pandas DataFrame if usedf=True
            df = data
            df.index = df.index.strftime('%Y-%m-%d')
            result = []
            for date, row in df.iterrows():
                result.append({
                    "date": date,
                    "close": row['CLOSE'],
                    "volume": row['VOLUME']
                })
            return result
        except Exception as e:
            print(f"Error fetching wind data: {e}, using mock")
            return self._generate_mock_history(ticker, start_date, end_date)

    def _generate_mock_history(self, ticker: str, start_date: str, end_date: str):
        # 模拟生成 K 线收盘价数据用于展示
        start = datetime.strptime(start_date, "%Y-%m-%d")
        end = datetime.strptime(end_date, "%Y-%m-%d")
        days = (end - start).days
        
        data = []
        base_price = 100.0 if "605499" not in ticker else 150.0 # 东鹏饮料稍微高点
        for i in range(days + 1):
            current_date = start + timedelta(days=i)
            # Skip weekends
            if current_date.weekday() > 4:
                continue
            
            # Random walk
            change = random.uniform(-0.03, 0.03)
            base_price = base_price * (1 + change)
            
            data.append({
                "date": current_date.strftime("%Y-%m-%d"),
                "close": round(base_price, 2),
                "volume": random.randint(10000, 500000)
            })
        return data

# Singleton
wind_service = WindService()

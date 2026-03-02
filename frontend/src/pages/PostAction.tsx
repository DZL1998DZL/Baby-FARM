import React, { useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { createAction, uploadAttachment } from '../services/api';
import { Paperclip } from 'lucide-react';

const ACTION_TYPES = [
  "日常覆盖", "卖方交流", "专家交流", "公司交流", "草根调研", "深度覆盖"
];

const PostAction: React.FC = () => {
  const [title, setTitle] = useState('');
  const [actionType, setActionType] = useState(ACTION_TYPES[0]);
  const [ticker, setTicker] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Create Action
      const res = await createAction({
        title,
        action_type: actionType,
        ticker,
        conclusion,
        facts_and_logic: content,
        stock_tag: ''
      });

      // 2. Upload Attachment if exists
      if (file && res.data.id) {
        if (file.size > 10 * 1024 * 1024) {
          alert('附件大小不能超过10MB');
        } else {
          await uploadAttachment(res.data.id, file);
        }
      }

      alert('发布成功！');
      // Reset form
      setTitle('');
      setTicker('');
      setConclusion('');
      setContent('');
      setFile(null);
    } catch (error) {
      console.error(error);
      alert('发布失败，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">发布投研动作</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-sm">
        <div className="grid grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">标题 <span className="text-red-500">*</span></label>
                <input required type="text" value={title} onChange={e=>setTitle(e.target.value)} className="w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="请输入标题" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">动作类型 <span className="text-red-500">*</span></label>
                <select value={actionType} onChange={e=>setActionType(e.target.value)} className="w-full border border-gray-300 rounded-md p-2">
                    {ACTION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">覆盖对象代码 (Ticker) <span className="text-red-500">*</span></label>
            <input required type="text" value={ticker} onChange={e=>setTicker(e.target.value)} className="w-full border border-gray-300 rounded-md p-2" placeholder="如: 605499.SH" />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">一句话结论/总结 <span className="text-red-500">*</span></label>
            <input required type="text" value={conclusion} onChange={e=>setConclusion(e.target.value)} className="w-full border border-gray-300 rounded-md p-2" placeholder="请输入一句话结论" />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">获得的事实与逻辑 <span className="text-red-500">*</span></label>
            <div className="border border-gray-300 rounded-md bg-white">
                <ReactQuill theme="snow" value={content} onChange={setContent} style={{ height: '300px', marginBottom: '40px' }} />
            </div>
        </div>

        <div>
             <label className="block text-sm font-medium text-gray-700 mb-2">附件上传 (支持 &lt; 10MB)</label>
             <div className="flex items-center space-x-4">
                 <label className="flex items-center px-4 py-2 bg-gray-50 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-100">
                     <Paperclip className="w-4 h-4 mr-2 text-gray-600" />
                     <span className="text-sm text-gray-600">选择文件</span>
                     <input type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
                 </label>
                 {file && <span className="text-sm text-indigo-600">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</span>}
             </div>
        </div>

        <div className="pt-4 border-t flex justify-end">
            <button disabled={loading} type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 font-medium">
                {loading ? '发布中...' : '发布动作'}
            </button>
        </div>
      </form>
    </div>
  );
};

export default PostAction;

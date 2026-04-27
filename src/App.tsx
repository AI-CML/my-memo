/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Tag as TagIcon, 
  X, 
  FileText, 
  Calendar,
  Hash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

const STORAGE_KEY = 'mymemo.notes';

const INITIAL_SEEDS: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "브랜드 컬러를 준수하고, 타이포그래피는 Inter 폰트를 기본으로 사용합니다.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toLocaleString(),
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 리팩터링\n3. 디자인 패턴의 아름다움",
    tags: ["독서", "자기개발"],
    updatedAt: new Date(Date.now() - 86400000).toLocaleString(),
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "실시간 협업이 가능한 캔버스 툴 프로젝트 구상 중.",
    tags: ["업무", "개발"],
    updatedAt: new Date(Date.now() - 172800000).toLocaleString(),
  },
];

// --- Utility Components ---

const Modal = ({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg overflow-hidden bg-white rounded-2xl shadow-2xl"
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// --- Main App Component ---

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Note Form State
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formTags, setFormTags] = useState('');

  // Initialization
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse notes from local storage", e);
        setNotes(INITIAL_SEEDS);
      }
    } else {
      setNotes(INITIAL_SEEDS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEEDS));
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  // Derived State
  const allTags = useMemo(() => {
    const tagMap: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        tagMap[tag] = (tagMap[tag] || 0) + 1;
      });
    });
    return Object.entries(tagMap).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter(note => {
        const matchesSearch = 
          note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;
        
        return matchesSearch && matchesTag;
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, searchQuery, selectedTag]);

  // Actions
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const newNote: Note = {
      id: Date.now(),
      title: formTitle,
      body: formBody,
      tags: formTags.split(',').map(s => s.trim()).filter(Boolean),
      updatedAt: new Date().toLocaleString(),
    };

    const updatedNotes = [newNote, ...notes];
    setNotes(updatedNotes);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
    
    setIsModalOpen(false);
    setFormTitle('');
    setFormBody('');
    setFormTags('');
  };

  const handleDeleteNote = (id: number) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      const updatedNotes = notes.filter(n => n.id !== id);
      setNotes(updatedNotes);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900 pb-20 lg:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <FileText className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight hidden sm:block">MyMemo</h1>
          </div>

          <div className="flex-1 max-w-md relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-black transition-colors" />
            <input 
              type="text" 
              placeholder="제목, 본문, 태그 검색..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-100 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-black/5 focus:bg-white transition-all outline-none"
            />
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">새 메모</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex max-w-7xl mx-auto w-full px-4 py-8">
        {/* Sidebar */}
        <aside className="w-64 hidden lg:block pr-8 shrink-0">
          <nav className="space-y-6 sticky top-24">
            <div>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">필터</h2>
              <button 
                onClick={() => setSelectedTag(null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${!selectedTag ? 'bg-black text-white shadow-lg shadow-black/20' : 'hover:bg-gray-200 text-gray-600'}`}
              >
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4" />
                  <span>전체</span>
                </div>
                <span className={`text-xs ${!selectedTag ? 'text-gray-400' : 'text-gray-400'}`}>
                  {notes.length}
                </span>
              </button>
            </div>

            {allTags.length > 0 && (
              <div>
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">태그</h2>
                <div className="space-y-1">
                  {allTags.map(([tag, count]) => (
                    <button 
                      key={tag}
                      onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${selectedTag === tag ? 'bg-gray-200 text-black font-medium' : 'hover:bg-gray-100 text-gray-600'}`}
                    >
                      <div className="flex items-center gap-2">
                        <TagIcon className="w-3.5 h-3.5 opacity-60" />
                        <span>{tag}</span>
                      </div>
                      <span className="text-xs text-gray-400 font-mono">{count}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-500">
              {selectedTag ? (
                <span className="flex items-center gap-1.5 capitalize">
                  <TagIcon className="w-3.5 h-3.5" />
                  {selectedTag} 필터됨 ({filteredNotes.length})
                </span>
              ) : (
                `총 ${filteredNotes.length}개의 메모`
              )}
            </h2>
          </div>

          {filteredNotes.length > 0 ? (
            <motion.div 
              layout
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <AnimatePresence mode="popLayout">
                {filteredNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group relative bg-white border border-gray-200 rounded-2xl p-5 hover:border-black/10 hover:shadow-xl hover:shadow-black/5 transition-all duration-300 flex flex-col min-h-[180px]"
                  >
                    <button 
                      onClick={() => handleDeleteNote(note.id)}
                      className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-all z-10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="pr-8 mb-3">
                      <h3 className="font-bold text-lg leading-tight group-hover:text-black transition-colors">{note.title}</h3>
                    </div>
                    
                    <p className="text-gray-600 text-sm line-clamp-4 mb-auto whitespace-pre-wrap leading-relaxed">
                      {note.body}
                    </p>

                    <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-3">
                      <div className="flex flex-wrap gap-1.5 flex-1">
                        {note.tags.map(tag => (
                          <span key={tag} className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1 text-gray-400 text-[10px] font-mono">
                        <Calendar className="w-3 h-3" />
                        {note.updatedAt.split(' ').slice(0, 3).join(' ')}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="h-[400px] flex flex-col items-center justify-center text-center p-8 bg-gray-100/50 rounded-3xl border-2 border-dashed border-gray-200">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">찾으시는 메모가 없어요</h3>
              <p className="text-gray-500 text-sm">검색어나 태그 필터를 확인해 보세요.</p>
            </div>
          )}
        </main>
      </div>

      {/* Create Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleAddNote} className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold tracking-tight">새 메모 만들기</h2>
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">제목</label>
              <input 
                type="text" 
                autoFocus
                placeholder="어떤 주제인가요?"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-black/5 focus:border-black outline-none transition-all placeholder:text-gray-300"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">내용</label>
              <textarea 
                placeholder="내용을 자유롭게 입력해 주세요..."
                value={formBody}
                onChange={(e) => setFormBody(e.target.value)}
                rows={5}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-black/5 focus:border-black outline-none transition-all resize-none placeholder:text-gray-300 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">태그 (쉼표로 구분)</label>
              <div className="relative">
                <TagIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="디자인, 개발, 아이디어"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-black/5 focus:border-black outline-none transition-all placeholder:text-gray-300"
                />
              </div>
            </div>
          </div>

          <div className="mt-8">
            <button 
              type="submit"
              className="w-full bg-black hover:bg-gray-800 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-black/10"
            >
              <Plus className="w-5 h-5" />
              메모 저장하기
            </button>
          </div>
        </form>
      </Modal>

      {/* Footer (Mobile Tag List) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-gray-200 p-3 overflow-x-auto z-40">
        <div className="flex gap-2 min-w-max px-2">
          <button 
            onClick={() => setSelectedTag(null)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${!selectedTag ? 'bg-black text-white shadow-lg shadow-black/20' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            ALL ({notes.length})
          </button>
          {allTags.map(([tag, count]) => (
            <button 
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${selectedTag === tag ? 'bg-black text-white shadow-lg shadow-black/20' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
              {tag} ({count})
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

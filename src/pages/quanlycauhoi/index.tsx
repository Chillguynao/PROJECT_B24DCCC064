import React, { useState, useEffect } from 'react';
import './index.less';

type Difficulty = 'Dễ' | 'Trung bình' | 'Khó' | 'Rất khó';

interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
}

interface Block {
  id: string;
  name: string;
}

interface Question {
  id: string;
  subjectId: string;
  blockId: string;
  content: string;
  difficulty: Difficulty;
}

interface ExamRequirement {
  blockId: string;
  difficulty: Difficulty;
  quantity: number;
}

interface ExamStructure {
  id: string;
  name: string;
  subjectId: string;
  requirements: ExamRequirement[];
}

interface Exam {
  id: string;
  title: string;
  questions: Question[];
  createdAt: string;
}

const BankManagement = () => {
  
  const [subjects, setSubjects] = useState<Subject[]>([
    { id: '1', code: 'CS101', name: 'Lập trình C++', credits: 3 },
    { id: '2', code: 'FE202', name: 'ReactJS Cơ bản', credits: 4 }
  ]);
  const [blocks, setBlocks] = useState<Block[]>([
    { id: 'b1', name: 'Tổng quan' },
    { id: 'b2', name: 'Chuyên sâu' }
  ]);
  const [questions, setQuestions] = useState<Question[]>([
    { id: 'Q1', subjectId: '1', blockId: 'b1', content: 'C++ là gì?', difficulty: 'Dễ' },
    { id: 'Q2', subjectId: '1', blockId: 'b2', content: 'Con trỏ trong C++?', difficulty: 'Khó' },
  ]);
  const [structures, setStructures] = useState<ExamStructure[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  
  const [activeTab, setActiveTab] = useState<'questions' | 'subjects' | 'blocks' | 'structures'>('questions');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [filterBlock, setFilterBlock] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [showAddBlock, setShowAddBlock] = useState(false);
  const [showAddStructure, setShowAddStructure] = useState(false);
  const [editingStructure, setEditingStructure] = useState<ExamStructure | null>(null);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null); // Thêm state cho xem chi tiết đề thi
  const [newQuestion, setNewQuestion] = useState({
    subjectId: '',
    blockId: '',
    content: '',
    difficulty: 'Dễ' as Difficulty
  });
  const [newSubject, setNewSubject] = useState({
    code: '',
    name: '',
    credits: 1
  });
  const [newBlock, setNewBlock] = useState({
    name: ''
  });
  const [newStructure, setNewStructure] = useState({
    name: '',
    subjectId: '',
    requirements: [] as ExamRequirement[]
  });
  
  // Functions
  const addQuestion = () => {
    if (!newQuestion.subjectId || !newQuestion.blockId || !newQuestion.content.trim()) {
      setError('Vui lòng điền đầy đủ thông tin!');
      return;
    }
    const question: Question = {
      id: `Q${Date.now()}`,
      ...newQuestion
    };
    setQuestions([...questions, question]);
    setNewQuestion({ subjectId: '', blockId: '', content: '', difficulty: 'Dễ' });
    setShowAddQuestion(false);
    setSuccess('Thêm câu hỏi thành công!');
    setTimeout(() => setSuccess(null), 3000);
  };
  
  const addSubject = () => {
    if (!newSubject.code.trim() || !newSubject.name.trim()) {
      setError('Vui lòng điền đầy đủ thông tin!');
      return;
    }
    const subject: Subject = {
      id: `S${Date.now()}`,
      ...newSubject
    };
    setSubjects([...subjects, subject]);
    setNewSubject({ code: '', name: '', credits: 1 });
    setShowAddSubject(false);
    setSuccess('Thêm môn học thành công!');
    setTimeout(() => setSuccess(null), 3000);
  };
  
  const addBlock = () => {
    if (!newBlock.name.trim()) {
      setError('Vui lòng nhập tên khối kiến thức!');
      return;
    }
    const block: Block = {
      id: `B${Date.now()}`,
      name: newBlock.name
    };
    setBlocks([...blocks, block]);
    setNewBlock({ name: '' });
    setShowAddBlock(false);
    setSuccess('Thêm khối kiến thức thành công!');
    setTimeout(() => setSuccess(null), 3000);
  };
  
  const addStructure = () => {
    if (!newStructure.name.trim() || !newStructure.subjectId || newStructure.requirements.length === 0) {
      setError('Vui lòng điền đầy đủ thông tin và thêm yêu cầu!');
      return;
    }
    const structure: ExamStructure = {
      id: `ST${Date.now()}`,
      ...newStructure
    };
    setStructures([...structures, structure]);
    setNewStructure({ name: '', subjectId: '', requirements: [] });
    setShowAddStructure(false);
    setSuccess('Thêm cấu trúc đề thi thành công!');
    setTimeout(() => setSuccess(null), 3000);
  };
  
  const editStructure = (structure: ExamStructure) => {
    setEditingStructure(structure);
    setNewStructure({
      name: structure.name,
      subjectId: structure.subjectId,
      requirements: [...structure.requirements]
    });
    setShowAddStructure(true);
  };
  
  const updateStructure = () => {
    if (!newStructure.name.trim() || !newStructure.subjectId || newStructure.requirements.length === 0) {
      setError('Vui lòng điền đầy đủ thông tin và thêm yêu cầu!');
      return;
    }
    if (!editingStructure) return;
    const updatedStructure: ExamStructure = {
      ...editingStructure,
      name: newStructure.name,
      subjectId: newStructure.subjectId,
      requirements: [...newStructure.requirements]
    };
    setStructures(structures.map(s => s.id === editingStructure.id ? updatedStructure : s));
    setNewStructure({ name: '', subjectId: '', requirements: [] });
    setEditingStructure(null);
    setShowAddStructure(false);
    setSuccess('Cập nhật cấu trúc đề thi thành công!');
    setTimeout(() => setSuccess(null), 3000);
  };
  
  const deleteStructure = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa cấu trúc này?')) {
      setStructures(structures.filter(s => s.id !== id));
      setSuccess('Xóa cấu trúc đề thi thành công!');
      setTimeout(() => setSuccess(null), 3000);
    }
  };
  
  const cancelEdit = () => {
    setNewStructure({ name: '', subjectId: '', requirements: [] });
    setEditingStructure(null);
    setShowAddStructure(false);
  };
  
  const addRequirement = () => {
    const req: ExamRequirement = {
      blockId: '',
      difficulty: 'Dễ',
      quantity: 1
    };
    setNewStructure({
      ...newStructure,
      requirements: [...newStructure.requirements, req]
    });
  };
  
  const updateRequirement = (index: number, field: keyof ExamRequirement, value: string | number) => {
    const updatedReqs = [...newStructure.requirements];
    updatedReqs[index] = { ...updatedReqs[index], [field]: value };
    setNewStructure({ ...newStructure, requirements: updatedReqs });
  };
  
  const removeRequirement = (index: number) => {
    const updatedReqs = newStructure.requirements.filter((_, i) => i !== index);
    setNewStructure({ ...newStructure, requirements: updatedReqs });
  };
  
  const handleGenerateExam = (structure: ExamStructure) => {
    let finalQuestions: Question[] = [];
    let isError = false;
    for (const req of structure.requirements) {
      const pool = questions.filter(q =>
        q.subjectId === structure.subjectId &&
        q.blockId === req.blockId &&
        q.difficulty === req.difficulty
      );
      if (pool.length < req.quantity) {
        const blockName = blocks.find(b => b.id === req.blockId)?.name || 'N/A';
        const subjectName = subjects.find(s => s.id === structure.subjectId)?.name || 'N/A';
        setError(
          `Không đủ câu hỏi cho môn "${subjectName}", khối "${blockName}", mức độ "${req.difficulty}" — cần ${req.quantity}, chỉ có ${pool.length}`
        );
        isError = true;
        break;
      }
      const shuffled = [...pool].sort(() => 0.5 - Math.random());
      finalQuestions = [...finalQuestions, ...shuffled.slice(0, req.quantity)];
    }
    if (!isError) {
      const newExam: Exam = {
        id: `EXAM_${Date.now()}`,
        title: `${structure.name} - ${new Date().toLocaleDateString()}`,
        questions: finalQuestions,
        createdAt: new Date().toLocaleString()
      };
      setExams([newExam, ...exams]);
      setError(null);
      setSuccess('Tạo đề thi thành công!');
      setTimeout(() => setSuccess(null), 3000);
    }
  };
  
  const deleteExam = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đề thi này?')) {
      setExams(exams.filter(ex => ex.id !== id));
      setSuccess('Xóa đề thi thành công!');
      setTimeout(() => setSuccess(null), 3000);
    }
  };
  
  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = !filterSubject || q.subjectId === filterSubject;
    const matchesDifficulty = !filterDifficulty || q.difficulty === filterDifficulty;
    const matchesBlock = !filterBlock || q.blockId === filterBlock;
    return matchesSearch && matchesSubject && matchesDifficulty && matchesBlock;
  });
  
  return (
    <div className="admin-container">
      <header className="header">
        <h1>Hệ thống Ngân hàng Câu hỏi</h1>
        <p>Quản lý câu hỏi tự luận & Cấu trúc đề thi</p>
      </header>
      <div className="tabs">
        <button
          className={activeTab === 'questions' ? 'active' : ''}
          onClick={() => setActiveTab('questions')}
        >
          Quản lý câu hỏi
        </button>
        <button
          className={activeTab === 'subjects' ? 'active' : ''}
          onClick={() => setActiveTab('subjects')}
        >
          Danh mục môn học
        </button>
        <button
          className={activeTab === 'blocks' ? 'active' : ''}
          onClick={() => setActiveTab('blocks')}
        >
          Danh mục khối kiến thức
        </button>
        <button
          className={activeTab === 'structures' ? 'active' : ''}
          onClick={() => setActiveTab('structures')}
        >
          Cấu trúc đề thi
        </button>
      </div>
      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}
      <div className="main-layout">
        <aside className="sidebar">
          <div className="card">
            <h3>Bộ lọc tìm kiếm</h3>
            <input
              type="text"
              placeholder="Tìm nội dung câu hỏi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
              <option value="">Tất cả môn học</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select value={filterDifficulty} onChange={(e) => setFilterDifficulty(e.target.value)}>
              <option value="">Mọi mức độ</option>
              <option value="Dễ">Dễ</option>
              <option value="Trung bình">Trung bình</option>
              <option value="Khó">Khó</option>
              <option value="Rất khó">Rất khó</option>
            </select>
            <select value={filterBlock} onChange={(e) => setFilterBlock(e.target.value)}>
              <option value="">Tất cả khối</option>
              {blocks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="card">
            <h3>Thống kê</h3>
            <p>Tổng câu hỏi: {questions.length}</p>
            <p>Môn học: {subjects.length}</p>
            <p>Khối kiến thức: {blocks.length}</p>
            <p>Đề thi: {exams.length}</p>
          </div>
        </aside>
        <main className="content">
          {activeTab === 'questions' && (
            <section className="card">
              <div className="section-header">
                <h2>Ngân hàng câu hỏi</h2>
                <button className="btn-primary" onClick={() => setShowAddQuestion(true)}>
                  + Thêm câu hỏi
                </button>
              </div>
              {showAddQuestion && (
                <div className="modal">
                  <div className="modal-content">
                    <h3>Thêm câu hỏi mới</h3>
                    <select
                      value={newQuestion.subjectId}
                      onChange={(e) => setNewQuestion({...newQuestion, subjectId: e.target.value})}
                    >
                      <option value="">Chọn môn học</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <select
                      value={newQuestion.blockId}
                      onChange={(e) => setNewQuestion({...newQuestion, blockId: e.target.value})}
                    >
                      <option value="">Chọn khối kiến thức</option>
                      {blocks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                    <select
                      value={newQuestion.difficulty}
                      onChange={(e) => setNewQuestion({...newQuestion, difficulty: e.target.value as Difficulty})}
                    >
                      <option value="Dễ">Dễ</option>
                      <option value="Trung bình">Trung bình</option>
                      <option value="Khó">Khó</option>
                      <option value="Rất khó">Rất khó</option>
                    </select>
                    <textarea
                      placeholder="Nội dung câu hỏi..."
                      value={newQuestion.content}
                      onChange={(e) => setNewQuestion({...newQuestion, content: e.target.value})}
                      rows={4}
                    />
                    <div className="modal-actions">
                      <button onClick={addQuestion}>Thêm</button>
                      <button onClick={() => setShowAddQuestion(false)}>Hủy</button>
                    </div>
                  </div>
                </div>
              )}
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Mã</th>
                    <th>Môn học</th>
                    <th>Nội dung</th>
                    <th>Mức độ</th>
                    <th>Khối kiến thức</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuestions.map(q => (
                    <tr key={q.id}>
                      <td>{q.id}</td>
                      <td>{subjects.find(s => s.id === q.subjectId)?.name}</td>
                      <td>{q.content}</td>
                      <td><span className={`tag ${q.difficulty}`}>{q.difficulty}</span></td>
                      <td>{blocks.find(b => b.id === q.blockId)?.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {activeTab === 'subjects' && (
            <section className="card">
              <div className="section-header">
                <h2>Danh mục môn học</h2>
                <button className="btn-primary" onClick={() => setShowAddSubject(true)}>
                  + Thêm môn học
                </button>
              </div>
              {showAddSubject && (
                <div className="modal">
                  <div className="modal-content">
                    <h3>Thêm môn học mới</h3>
                    <input
                      type="text"
                      placeholder="Mã môn học"
                      value={newSubject.code}
                      onChange={(e) => setNewSubject({...newSubject, code: e.target.value})}
                    />
                    <input
                      type="text"
                      placeholder="Tên môn học"
                      value={newSubject.name}
                      onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                    />
                    <input
                      type="number"
                      placeholder="Số tín chỉ"
                      value={newSubject.credits}
                      onChange={(e) => setNewSubject({...newSubject, credits: parseInt(e.target.value) || 1})}
                      min="1"
                    />
                    <div className="modal-actions">
                      <button onClick={addSubject}>Thêm</button>
                      <button onClick={() => setShowAddSubject(false)}>Hủy</button>
                    </div>
                  </div>
                </div>
              )}
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Mã môn</th>
                    <th>Tên môn</th>
                    <th>Số tín chỉ</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map(s => (
                    <tr key={s.id}>
                      <td>{s.code}</td>
                      <td>{s.name}</td>
                      <td>{s.credits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {activeTab === 'blocks' && (
            <section className="card">
              <div className="section-header">
                <h2>Danh mục khối kiến thức</h2>
                <button className="btn-primary" onClick={() => setShowAddBlock(true)}>
                  + Thêm khối
                </button>
              </div>
              {showAddBlock && (
                <div className="modal">
                  <div className="modal-content">
                    <h3>Thêm khối kiến thức mới</h3>
                    <input
                      type="text"
                      placeholder="Tên khối kiến thức"
                      value={newBlock.name}
                      onChange={(e) => setNewBlock({...newBlock, name: e.target.value})}
                    />
                    <div className="modal-actions">
                      <button onClick={addBlock}>Thêm</button>
                      <button onClick={() => setShowAddBlock(false)}>Hủy</button>
                    </div>
                  </div>
                </div>
              )}
              <ul className="block-list">
                {blocks.map(b => (
                  <li key={b.id}>{b.name}</li>
                ))}
              </ul>
            </section>
          )}
          {activeTab === 'structures' && (
            <section className="card">
              <div className="section-header">
                <h2>Cấu trúc đề thi</h2>
                <button className="btn-primary" onClick={() => setShowAddStructure(true)}>
                  + Thêm cấu trúc
                </button>
              </div>
              {showAddStructure && (
                <div className="modal">
                  <div className="modal-content">
                    <h3>{editingStructure ? 'Sửa cấu trúc đề thi' : 'Thêm cấu trúc đề thi mới'}</h3>
                    <input
                      type="text"
                      placeholder="Tên cấu trúc"
                      value={newStructure.name}
                      onChange={(e) => setNewStructure({...newStructure, name: e.target.value})}
                    />
                    <select
                      value={newStructure.subjectId}
                      onChange={(e) => setNewStructure({...newStructure, subjectId: e.target.value})}
                    >
                      <option value="">Chọn môn học</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <h4>Yêu cầu câu hỏi:</h4>
                    {newStructure.requirements.map((req, index) => (
                      <div key={index} className="requirement-row">
                        <select
                          value={req.blockId}
                          onChange={(e) => updateRequirement(index, 'blockId', e.target.value)}
                        >
                          <option value="">Chọn khối</option>
                          {blocks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                        <select
                          value={req.difficulty}
                          onChange={(e) => updateRequirement(index, 'difficulty', e.target.value as Difficulty)}
                        >
                          <option value="Dễ">Dễ</option>
                          <option value="Trung bình">Trung bình</option>
                          <option value="Khó">Khó</option>
                          <option value="Rất khó">Rất khó</option>
                        </select>
                        <input
                          type="number"
                          value={req.quantity}
                          onChange={(e) => updateRequirement(index, 'quantity', parseInt(e.target.value) || 1)}
                          min="1"
                          style={{width: '60px'}}
                        />
                        <button onClick={() => removeRequirement(index)}>X</button>
                      </div>
                    ))}
                    <button onClick={addRequirement}>+ Thêm yêu cầu</button>
                    <div className="modal-actions">
                      <button onClick={editingStructure ? updateStructure : addStructure}>
                        {editingStructure ? 'Cập nhật' : 'Thêm'}
                      </button>
                      <button onClick={cancelEdit}>Hủy</button>
                    </div>
                  </div>
                </div>
              )}
              <div className="structure-grid">
                {structures.map(st => (
                  <div key={st.id} className="structure-item">
                    <h4>{st.name}</h4>
                    <p>Môn: {subjects.find(s => s.id === st.subjectId)?.name}</p>
                    <p>Yêu cầu: {st.requirements.length} loại</p>
                    <div className="structure-actions">
                      <button className="btn-primary" onClick={() => handleGenerateExam(st)}>
                        Tạo đề thi
                      </button>
                      <button className="btn-outline" onClick={() => editStructure(st)}>
                        Sửa
                      </button>
                      <button className="btn-danger" onClick={() => deleteStructure(st.id)}>
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          <section className="card">
            <h2>Đề thi đã tạo</h2>
            <div className="exam-grid">
              {exams.map(ex => (
                <div key={ex.id} className="exam-item">
                  <h4>{ex.title}</h4>
                  <small>{ex.createdAt}</small>
                  <p>{ex.questions.length} câu hỏi</p>
                  <div className="structure-actions"> {/* Thêm class để style nút tương tự */}
                    <button className="btn-outline" onClick={() => setSelectedExam(ex)}>
                      Xem chi tiết
                    </button>
                    <button className="btn-danger" onClick={() => deleteExam(ex.id)}>
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
      
      {}
      {selectedExam && (
        <div className="modal">
          <div className="modal-content">
            <h3>{selectedExam.title}</h3>
            <p>Ngày tạo: {selectedExam.createdAt}</p>
            <h4>Danh sách câu hỏi:</h4>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Nội dung</th>
                  <th>Mức độ</th>
                  <th>Khối kiến thức</th>
                </tr>
              </thead>
              <tbody>
                {selectedExam.questions.map(q => (
                  <tr key={q.id}>
                    <td>{q.id}</td>
                    <td>{q.content}</td>
                    <td><span className={`tag ${q.difficulty}`}>{q.difficulty}</span></td>
                    <td>{blocks.find(b => b.id === q.blockId)?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="modal-actions">
              <button onClick={() => setSelectedExam(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BankManagement;
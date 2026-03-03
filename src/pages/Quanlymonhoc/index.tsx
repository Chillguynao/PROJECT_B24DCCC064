import React, { useState, useEffect } from 'react';
import { Button, Modal, Input, message } from 'antd';
import './index.less';



const Quanlymonhoc: React.FC = () => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [goals, setGoals] = useState<any>({});

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<any>(null);
  const [editingSession, setEditingSession] = useState<any>(null);

  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSession, setNewSession] = useState({
    date: '',
    duration: 60,
    content: '',
    note: ''
  });

  useEffect(() => {
    const savedSubjects = localStorage.getItem('subjects');
    const savedSessions = localStorage.getItem('sessions');
    const savedGoals = localStorage.getItem('goals');

    if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
    else {
      const defaults = [
        { id: '1', name: 'Toán' },
        { id: '2', name: 'Văn' },
        { id: '3', name: 'Anh' },
        { id: '4', name: 'Công Nghệ' },
        { id: '5', name: 'Tin học' },
      ];
      setSubjects(defaults);
      localStorage.setItem('subjects', JSON.stringify(defaults));
    }

    if (savedSessions) setSessions(JSON.parse(savedSessions));
    if (savedGoals) setGoals(JSON.parse(savedGoals));
  }, []);

  useEffect(() => { localStorage.setItem('subjects', JSON.stringify(subjects)); }, [subjects]);
  useEffect(() => { localStorage.setItem('sessions', JSON.stringify(sessions)); }, [sessions]);
  useEffect(() => { localStorage.setItem('goals', JSON.stringify(goals)); }, [goals]);

  
  const getTotalLearned = (subjectId?: string) => {
    return sessions
      .filter(s => !subjectId || s.subjectId === subjectId)
      .reduce((sum, s) => sum + Number(s.duration), 0);
  };

  const addOrEditSubject = () => {
    if (!newSubjectName) return;
    if (editingSubject) {
      setSubjects(subjects.map(s => s.id === editingSubject.id ? { ...s, name: newSubjectName } : s));
    } else {
      setSubjects([...subjects, { id: Date.now().toString(), name: newSubjectName }]);
    }
    setNewSubjectName('');
    setEditingSubject(null);
    setShowSubjectModal(false);
    message.success('Đã lưu môn học ok!');
  };

  const deleteSubject = (id: string) => {
    if (confirm('Xóa môn này,chắc chưa?')) {
      setSubjects(subjects.filter(s => s.id !== id));
      setSessions(sessions.filter(s => s.subjectId !== id));
      if (selectedSubjectId === id) setSelectedSubjectId('');
    }
  };

  const openEditSession = (s: any) => {
    setEditingSession(s);
    setNewSession({
      date: s.date,
      duration: s.duration,
      content: s.content,
      note: s.note || ''
    });
    setShowSessionModal(true);
  };

 
  const updateGoal = (subjectId: string, minutes: number) => {
    setGoals({ ...goals, [subjectId]: minutes });
  };

  const addOrEditSession = () => {
    if (!newSession.date || !newSession.duration || !newSession.content) {
      message.error('Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    if (editingSession) {
      setSessions(sessions.map(s => s.id === editingSession.id ? { ...editingSession, ...newSession } : s));
    } else {
      setSessions([...sessions, { id: Date.now().toString(), subjectId: selectedSubjectId, ...newSession }]);
    }
    setNewSession({ date: '', duration: 60, content: '', note: '' });
    setEditingSession(null);
    setShowSessionModal(false);
    message.success('Đã lưu buổi học!');
  };

  const deleteSession = (id: string) => {
    if (confirm('Xóa buổi học này chắc chưa?')) {
      setSessions(sessions.filter(s => s.id !== id));
    }
  };

  const currentMonth = new Date().toISOString().slice(0, 7);

  return (
    <div className="qlmh-container">
      <h1> Quản lý tiến độ học tập</h1>
      <p className="month-label">Tháng {currentMonth}</p>

      
      <section className="section">
        <h2>1. Danh mục môn học</h2>
        <Button type="primary" onClick={() => { setEditingSubject(null); setNewSubjectName(''); setShowSubjectModal(true); }}>
          + Thêm môn học
        </Button>

        <ul className="subject-list">
          {subjects.map(s => (
            <li key={s.id} className="subject-item">
              <span className="subject-name">{s.name}</span>
              <div className="subject-actions">
                <Button size="small" onClick={() => { setEditingSubject(s); setNewSubjectName(s.name); setShowSubjectModal(true); }}>
                  Sửa
                </Button>
                <Button size="small" danger onClick={() => deleteSubject(s.id)}>
                  Xóa
                </Button>
                <Button size="small" onClick={() => setSelectedSubjectId(s.id)}>
                  Thêm buổi học
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>

    
      {selectedSubjectId && (
        <section className="section">
          <h2>
            2. Buổi học của {subjects.find(s => s.id === selectedSubjectId)?.name}
            <Button type="primary" onClick={() => { setEditingSession(null); setNewSession({ date: '', duration: 60, content: '', note: '' }); setShowSessionModal(true); }} style={{ marginLeft: 15 }}>
              + Thêm buổi học
            </Button>
          </h2>

          <ul className="session-list">
            {sessions
              .filter(s => s.subjectId === selectedSubjectId)
              .map(s => (
                <li key={s.id} className="session-item">
                  <div className="session-header">
                    <strong>{s.date}</strong> — {s.duration} phút
                  </div>
                  <div><strong>Nội dung:</strong> {s.content}</div>
                  {s.note && <div><strong>Ghi chú:</strong> {s.note}</div>}
                  <div className="session-actions">
                    <Button size="small" onClick={() => openEditSession(s)}>Sửa</Button>
                    <Button size="small" danger onClick={() => deleteSession(s.id)}>Xóa</Button>
                  </div>
                </li>
              ))}
          </ul>

          <p className="total-time">
            Tổng thời gian đã học: <strong>{getTotalLearned(selectedSubjectId)} phút</strong>
          </p>
        </section>
      )}

      
      <section className="section goal-section">
        <h2>3. Mục tiêu học tập tháng này</h2>
        {subjects.map(s => (
          <div key={s.id} className="goal-item">
            Mục tiêu {s.name}:
            <Input
              type="number"
              className="goal-input"
              value={goals[s.id] || 0}
              onChange={e => updateGoal(s.id, Number(e.target.value))}
            />
            phút
          </div>
        ))}

        <div className="goal-item total-goal">
          Tổng mục tiêu tháng: <strong>{subjects.reduce((sum, s) => sum + (goals[s.id] || 0), 0)} phút</strong>
        </div>

        <p className="total-progress">
          Tổng đã học: <strong>{getTotalLearned()} / {subjects.reduce((sum, s) => sum + (goals[s.id] || 0), 0)} phút</strong>
        </p>
      </section>

     
      <Modal
        title={editingSubject ? "Sửa môn học" : "Thêm môn học"}
        visible={showSubjectModal}
        onOk={addOrEditSubject}
        onCancel={() => setShowSubjectModal(false)}
        okText="Lưu"
      >
        <Input
          placeholder="Tên môn học"
          value={newSubjectName}
          onChange={e => setNewSubjectName(e.target.value)}
        />
      </Modal>

     
      <Modal
        title={editingSession ? "Sửa buổi học" : "Thêm buổi học"}
        visible={showSessionModal}
        onOk={addOrEditSession}
        onCancel={() => setShowSessionModal(false)}
        okText="Lưu"
        width={500}
      >
        <div className="modal-field">
          <label>Ngày giờ:</label>
          <Input
            type="datetime-local"
            value={newSession.date}
            onChange={e => setNewSession({ ...newSession, date: e.target.value })}
          />
        </div>

        <div className="modal-field">
          <label>Thời lượng (phút):</label>
          <Input
            type="number"
            min="0"
            value={newSession.duration}
            onChange={e => {
              const value = Number(e.target.value);
              if (value >= 0) {
                setNewSession({ ...newSession, duration: value });
              }
            }}
          />
        </div>

        <div className="modal-field">
          <label>Nội dung đã học:</label>
          <Input.TextArea
            rows={3}
            value={newSession.content}
            onChange={e => setNewSession({ ...newSession, content: e.target.value })}
          />
        </div>

        <div className="modal-field">
          <label>Ghi chú:</label>
          <Input.TextArea
            rows={2}
            value={newSession.note}
            onChange={e => setNewSession({ ...newSession, note: e.target.value })}
          />
        </div>
      </Modal>
    </div>
  );




};
export default Quanlymonhoc;




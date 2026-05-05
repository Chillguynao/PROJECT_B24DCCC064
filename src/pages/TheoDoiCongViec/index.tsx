import React, { useState, useEffect } from 'react';
import { Layout, Button, Space, Modal, Form, Input, Select, DatePicker, message, Spin } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import Dashboard from './Dashboard';
import KanbanBoard from './KanbanBoard';
import TaskList from './TaskList';
import { ITask } from './type';
import dayjs from 'dayjs';
import './KanbanApp.less';

const { Content } = Layout;

const KanbanApp: React.FC = () => {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [view, setView] = useState<'board' | 'list'>('board');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ITask | null>(null);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();

 
  useEffect(() => {
    const saved = localStorage.getItem('kanban_tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (error) {
        message.error('Lỗi khi tải dữ liệu!');
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
    }
  }, [tasks, loading]);

  const onDragEnd = (result: any) => {
    const { destination, draggableId } = result;
    if (!destination) return;
    const updated = [...tasks];
    const taskIndex = updated.findIndex(t => t.id === draggableId);
    updated[taskIndex].status = destination.droppableId;
    setTasks(updated);
  };

  const handleSave = (values: any) => {
    const taskData: ITask = { 
      ...values, 
      deadline: values.deadline.format('YYYY-MM-DD'), 
      id: editingTask?.id || Date.now().toString(), 
      status: editingTask?.status || 'todo',
      description: values.description || '',
      tags: values.tags || []
    };
    
    if (editingTask) setTasks(tasks.map(t => t.id === editingTask.id ? taskData : t));
    else setTasks([...tasks, taskData]);
    
    setIsModalOpen(false);
    form.resetFields();
    message.success('Thành công!');
  };

  return (
    <Layout className="kanban-container">
      <Content>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
            <div style={{ marginTop: 16 }}>Đang tải dữ liệu...</div>
          </div>
        ) : (
          <>
            <Dashboard tasks={tasks} />
            
            <div style={{ margin: '20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space>
                <Button type={view === 'board' ? 'primary' : 'default'} onClick={() => setView('board')}>Board</Button>
                <Button type={view === 'list' ? 'primary' : 'default'} onClick={() => setView('list')}>List</Button>
              </Space>
              <Space>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingTask(null); setIsModalOpen(true); form.resetFields(); }}>Thêm Task</Button>
              </Space>
            </div>

            {view === 'board' ? <KanbanBoard tasks={tasks} onDragEnd={onDragEnd} /> : 
              <TaskList tasks={tasks} onDelete={(id) => setTasks(tasks.filter(t => t.id !== id))} onEdit={(t) => { setEditingTask(t); setIsModalOpen(true); form.setFieldsValue({...t, deadline: dayjs(t.deadline)}); }} />}
          </>
        )}
      </Content>

      <Modal title="Task" visible={isModalOpen} onOk={() => form.submit()} onCancel={() => setIsModalOpen(false)}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="title" label="Tiêu đề" rules={[{required: true}]}><Input /></Form.Item>
          <Form.Item name="description" label="Mô tả"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="priority" label="Ưu tiên" initialValue="Trung bình"><Select options={[{value:'Cao'}, {value:'Trung bình'}, {value:'Thấp'}]} /></Form.Item>
          <Form.Item name="deadline" label="Hạn chót" rules={[{required: true}]}><DatePicker style={{width:'100%'}} /></Form.Item>
          <Form.Item name="tags" label="Tags"><Select mode="tags" placeholder="Nhập tags" /></Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default KanbanApp;
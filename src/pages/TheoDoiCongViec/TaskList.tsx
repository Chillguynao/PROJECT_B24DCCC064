import React, { useState } from 'react';
import { Table, Tag, Space, Button, Popconfirm, Input, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { ITask } from './type';
import dayjs from 'dayjs';

const statusLabels: Record<ITask['status'], string> = {
  todo: 'Cần làm',
  doing: 'Đang làm',
  done: 'Hoàn thành',
};

interface Props {
  tasks: ITask[];
  onEdit: (task: ITask) => void;
  onDelete: (id: string) => void;
}

const TaskList: React.FC<Props> = ({ tasks, onEdit, onDelete }) => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string[]>([]);

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchText.toLowerCase()) &&
    (statusFilter.length === 0 || statusFilter.includes(task.status))
  );

  const columns: ColumnsType<ITask> = [
    { title: 'Tên Task', dataIndex: 'title', sorter: (a, b) => a.title.localeCompare(b.title) },
    { title: 'Mô tả', dataIndex: 'description' },
    { title: 'Trạng thái', dataIndex: 'status', filters: [
      { text: 'Cần làm', value: 'todo' },
      { text: 'Đang làm', value: 'doing' },
      { text: 'Hoàn thành', value: 'done' }
    ], onFilter: (value: string | number | boolean, record: ITask) => record.status === value as ITask['status'], render: (s: ITask['status']) => <Tag color="blue">{statusLabels[s]}</Tag> },
    { title: 'Mức độ', dataIndex: 'priority', filters: [
      { text: 'Cao', value: 'Cao' },
      { text: 'Trung bình', value: 'Trung bình' },
      { text: 'Thấp', value: 'Thấp' }
    ], onFilter: (value: string | number | boolean, record: ITask) => record.priority === value as ITask['priority'] },
    { title: 'Deadline', dataIndex: 'deadline', sorter: (a, b) => dayjs(a.deadline).unix() - dayjs(b.deadline).unix() },
    { title: 'Tags', dataIndex: 'tags', render: (tags: ITask['tags']) => (tags || []).map((tag: string) => <Tag key={tag}>{tag}</Tag>) },
    { title: 'Thao tác', render: (_: any, r: ITask) => (
      <Space>
        <Button icon={<EditOutlined />} onClick={() => onEdit(r)} />
        <Popconfirm title="Xóa task?" onConfirm={() => onDelete(r.id)}><Button danger icon={<DeleteOutlined />} /></Popconfirm>
      </Space>
    )}
  ];

  return (
    <div className="task-list-view">
      <Space style={{ marginBottom: 16 }}>
        <Input placeholder="Tìm kiếm theo tên" prefix={<SearchOutlined />} value={searchText} onChange={e => setSearchText(e.target.value)} />
        <Select mode="multiple" placeholder="Lọc theo trạng thái" value={statusFilter} onChange={setStatusFilter} style={{ minWidth: 150 }}>
          <Select.Option value="todo">Cần làm</Select.Option>
          <Select.Option value="doing">Đang làm</Select.Option>
          <Select.Option value="done">Hoàn thành</Select.Option>
        </Select>
      </Space>
      <Table 
        dataSource={filteredTasks} 
        columns={columns} 
        rowKey="id" 
        pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
        scroll={{ x: 800 }}
      />
    </div>
  );
};

export default TaskList;
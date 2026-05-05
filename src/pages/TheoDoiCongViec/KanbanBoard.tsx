import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { Tag, Typography, Badge, Input, Alert } from 'antd';
import { ClockCircleOutlined, SyncOutlined, CheckCircleOutlined, SearchOutlined } from '@ant-design/icons';
import { ITask } from './type';
import dayjs from 'dayjs';

const { Text } = Typography;

interface Props {
  tasks: ITask[];
  onDragEnd: (result: DropResult) => void;
}

const KanbanBoard: React.FC<Props> = ({ tasks, onDragEnd }) => {
  const [searchText, setSearchText] = useState('');

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchText.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchText.toLowerCase()) ||
    task.tags?.some(tag => tag.toLowerCase().includes(searchText.toLowerCase()))
  );

  const isOverdue = (deadline: string) => dayjs(deadline).isBefore(dayjs(), 'day');

  const columns = [
    { id: 'todo', title: 'Cần làm', icon: <ClockCircleOutlined />, color: '#faad14' },
    { id: 'doing', title: 'Đang làm', icon: <SyncOutlined spin />, color: '#1890ff' },
    { id: 'done', title: 'Hoàn thành', icon: <CheckCircleOutlined style={{color: '#52c41a'}} />, color: '#52c41a' }
  ];

  return (
    <div className="kanban-board-container">
      <div style={{ marginBottom: 16 }}>
        <Input 
          placeholder="Tìm kiếm tasks..." 
          prefix={<SearchOutlined />} 
          value={searchText} 
          onChange={e => setSearchText(e.target.value)} 
          style={{ maxWidth: 300 }}
        />
      </div>
      
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-board">
          {columns.map(col => (
            <div key={col.id} className="kanban-column">
              <div className="column-title" style={{ borderBottom: `3px solid ${col.color}` }}>
                <span style={{ color: col.color }}>{col.icon} {col.title}</span>
                <Badge count={filteredTasks.filter(t => t.status === col.id).length} showZero color={col.color} />
              </div>
              <Droppable droppableId={col.id}>
                {(provided) => (
                  <div className="task-list" {...provided.droppableProps} ref={provided.innerRef}>
                    {filteredTasks.filter(t => t.status === col.id).map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(p) => (
                          <div 
                            className={`task-card priority-${task.priority} ${isOverdue(task.deadline) && task.status !== 'done' ? 'overdue' : ''}`} 
                            ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}
                          >
                            {isOverdue(task.deadline) && task.status !== 'done' && (
                              <Alert message="Quá hạn" type="error" showIcon style={{ marginBottom: 8, fontSize: 12, padding: '4px 8px' }} />
                            )}
                            <Text strong>{task.title}</Text>
                            {task.description && <div style={{ marginTop: 4, fontSize: 12, color: '#666' }}>{task.description}</div>}
                            <div style={{ marginTop: 8 }}>
                              {task.tags?.map(tag => <Tag key={tag} color="blue">{tag}</Tag>)}
                            </div>
                            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                              <ClockCircleOutlined /> {dayjs(task.deadline).format('DD/MM/YYYY')}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};

export default KanbanBoard;
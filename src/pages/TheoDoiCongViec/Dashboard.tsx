import React from 'react';
import { Row, Col, Card, Statistic, Progress } from 'antd';
import { CheckCircleOutlined, ExclamationCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { ITask } from './type';
import dayjs from 'dayjs';

interface Props { tasks: ITask[]; }

const Dashboard: React.FC<Props> = ({ tasks }) => {
  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'done').length,
    overdue: tasks.filter(t => t.status !== 'done' && dayjs(t.deadline).isBefore(dayjs(), 'day')).length,
    inProgress: tasks.filter(t => t.status === 'doing').length,
    todo: tasks.filter(t => t.status === 'todo').length
  };

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="dashboard-container">
      <Row gutter={16} className="dashboard-stats">
        <Col span={6}><Card><Statistic title="Tổng số Task" value={stats.total} prefix={<ClockCircleOutlined />} /></Card></Col>
        <Col span={6}><Card><Statistic title="Hoàn thành" value={stats.completed} valueStyle={{color: '#3f8600'}} prefix={<CheckCircleOutlined />} /></Card></Col>
        <Col span={6}><Card><Statistic title="Đang làm" value={stats.inProgress} valueStyle={{color: '#1890ff'}} /></Card></Col>
        <Col span={6}><Card><Statistic title="Quá hạn" value={stats.overdue} valueStyle={{color: '#cf1322'}} prefix={<ExclamationCircleOutlined />} /></Card></Col>
      </Row>
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="Tiến độ hoàn thành">
            <Progress percent={completionRate} status={completionRate === 100 ? 'success' : 'active'} />
            <div style={{ marginTop: 8, textAlign: 'center', color: '#666' }}>
              {stats.completed} / {stats.total} tasks đã hoàn thành
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
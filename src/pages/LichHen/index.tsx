import React, { useState, useEffect, useMemo } from 'react';
import { 
  Tabs, Table, Button, Modal, Form, Input, Select, 
  DatePicker, Tag, Card, Row, Col, Statistic, Rate, 
  message, Space, Typography, List, Avatar, Divider, InputNumber
} from 'antd';
import { 
  CalendarOutlined, UserOutlined, LineChartOutlined, 
  CheckCircleOutlined, DeleteOutlined, DollarCircleOutlined, 
  PlusOutlined, EditOutlined, ShopOutlined, ClockCircleOutlined,
  FileTextOutlined, SyncOutlined, StarOutlined 
} from '@ant-design/icons';
import dayjs from 'dayjs';
import './index.less';

const { TabPane } = Tabs;
const { Title, Text } = Typography;
const { Option } = Select;

const LichHen: React.FC = () => {
  
  const [appointments, setAppointments] = useState<any[]>(() => {
    const saved = localStorage.getItem('app_data');
    return saved ? JSON.parse(saved) : [];
  });

  const [employees, setEmployees] = useState<any[]>(() => {
    const saved = localStorage.getItem('emp_data');
    return saved ? JSON.parse(saved) : [
      { id: 'e1', name: 'Nguyễn Văn A', limit: 8, schedule: '9h-17h Thứ 6' },
      { id: 'e2', name: 'Trần Thị B', limit: 5, schedule: '8h-12h Thứ 7' }
    ];
  });

  const [services, setServices] = useState<any[]>(() => {
    const saved = localStorage.getItem('ser_data');
    return saved ? JSON.parse(saved) : [
      { id: 's1', name: 'Cắt tóc nam', price: 100000, duration: 30 },
      { id: 's2', name: 'Spa chăm sóc da', price: 500000, duration: 60 }
    ];
  });

  const [isAppModal, setIsAppModal] = useState(false);
  const [isEmpModal, setIsEmpModal] = useState(false);
  const [isSerModal, setIsSerModal] = useState(false);
  const [isRateModal, setIsRateModal] = useState(false);
  const [isDetailModal, setIsDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const [formApp] = Form.useForm();
  const [formEmp] = Form.useForm();
  const [formSer] = Form.useForm();
  const [formRate] = Form.useForm();

  useEffect(() => {
    localStorage.setItem('app_data', JSON.stringify(appointments));
    localStorage.setItem('emp_data', JSON.stringify(employees));
    localStorage.setItem('ser_data', JSON.stringify(services));
  }, [appointments, employees, services]);

  
  const handleSaveEmployee = (values: any) => {
    setEmployees([...employees, { id: Date.now().toString(), ...values }]);
    setIsEmpModal(false);
    formEmp.resetFields();
    message.success('Thêm nhân viên thành công');
  };

  const handleSaveService = (values: any) => {
    setServices([...services, { id: Date.now().toString(), ...values }]);
    setIsSerModal(false);
    formSer.resetFields();
    message.success('Thêm dịch vụ thành công');
  };

  
  const handleBooking = (values: any) => {
    const { date, employeeId } = values;
    const bookingTime = dayjs(date);
    
    const isConflict = appointments.some(app => 
      app.employeeId === employeeId && 
      dayjs(app.date).isSame(bookingTime, 'minute') &&
      app.status !== 'Hủy'
    );
    if (isConflict) return message.error('Nhân viên đã có lịch vào giờ này!');

    setAppointments([{ 
      id: Date.now(), 
      ...values, 
      status: 'Chờ duyệt', 
      customerName: 'Khách hàng Demo',
      date: bookingTime.toISOString(),
      note: values.note || '' 
    }, ...appointments]);
    
    setIsAppModal(false);
    formApp.resetFields();
    message.success('Đặt lịch thành công!');
  };

  
  const stats = useMemo(() => {
    const completed = appointments.filter(a => a.status === 'Hoàn thành');
    return {
      total: appointments.length,
      revenue: completed.reduce((sum, app) => sum + (services.find(s => s.id === app.serviceId)?.price || 0), 0),
      done: completed.length,
      pending: appointments.filter(a => a.status === 'Chờ duyệt').length
    };
  }, [appointments, services]);

  const columns = [
    { title: 'Khách hàng', render: () => 'Khách Demo' },
    { title: 'Dịch vụ', render: (r: any) => services.find(s => s.id === r.serviceId)?.name },
    { title: 'Nhân viên', render: (r: any) => employees.find(e => e.id === r.employeeId)?.name },
    { title: 'Thời gian', render: (r: any) => dayjs(r.date).format('HH:mm DD/MM') },
    { 
      title: 'Trạng thái', 
      dataIndex: 'status', 
      render: (s: string) => {
        let color = s === 'Xác nhận' ? 'cyan' : s === 'Hoàn thành' ? 'green' : s === 'Hủy' ? 'red' : 'blue';
        return <Tag color={color}>{s}</Tag>;
      } 
    },
    {
      title: 'Thao tác',
      render: (r: any) => (
        <Space>
          <Button type="link" size="small" onClick={() => { setSelectedItem(r); setIsDetailModal(true); }}>Chi tiết</Button>
          {r.status === 'Chờ duyệt' && (
            <Button size="small" type="primary" ghost onClick={() => setAppointments(prev => prev.map(a => a.id === r.id ? {...a, status: 'Xác nhận'} : a))}>Xác nhận</Button>
          )}
          {r.status === 'Xác nhận' && (
            <Button size="small" type="primary" onClick={() => setAppointments(prev => prev.map(a => a.id === r.id ? {...a, status: 'Hoàn thành'} : a))}>Xong</Button>
          )}
          {r.status === 'Hoàn thành' && !r.rating && (
            <Button size="small" icon={<StarOutlined />} onClick={() => { setSelectedItem(r); setIsRateModal(true); }}>Đánh giá</Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="main-container" style={{ padding: 24, background: '#f5f7fa', minHeight: '100vh' }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Title level={2}><ShopOutlined /> Quản lý Salon Pro</Title>
        <Space>
          <Button icon={<PlusOutlined />} onClick={() => { setSelectedItem(null); formEmp.resetFields(); setIsEmpModal(true); }}>Thêm NV</Button>
          <Button icon={<PlusOutlined />} onClick={() => { setSelectedItem(null); formSer.resetFields(); setIsSerModal(true); }}>Thêm Dịch vụ</Button>
          <Button type="primary" icon={<CalendarOutlined />} onClick={() => { formApp.resetFields(); setIsAppModal(true); }}>Đặt lịch mới</Button>
        </Space>
      </Row>

      <Tabs defaultActiveKey="1" type="card">
        <TabPane tab="Lịch hẹn" key="1">
          <Card><Table dataSource={appointments} columns={columns} rowKey="id" /></Card>
        </TabPane>

        <TabPane tab="Nhân viên & Dịch vụ" key="2">
          <Row gutter={16}>
            <Col span={14}>
              <Card title="Danh sách nhân viên">
                <Table size="small" dataSource={employees} rowKey="id" columns={[
                  { title: 'Tên', dataIndex: 'name' },
                  { title: 'Lịch làm', dataIndex: 'schedule' },
                  { render: (r) => <Button danger size="small" icon={<DeleteOutlined />} onClick={() => setEmployees(employees.filter(e => e.id !== r.id))} /> }
                ]} />
              </Card>
            </Col>
            <Col span={10}>
              <Card title="Dịch vụ">
                <Table size="small" dataSource={services} rowKey="id" columns={[
                  { title: 'Tên', dataIndex: 'name' },
                  { title: 'Giá', render: (r) => `${r.price.toLocaleString()}đ` },
                  { render: (r) => <Button danger size="small" icon={<DeleteOutlined />} onClick={() => setServices(services.filter(s => s.id !== r.id))} /> }
                ]} />
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="Báo cáo & Đánh giá" key="3">
          <Row gutter={16} style={{ marginBottom: 24 }}>
            {}
            <Col span={6}><Card><Statistic title="Doanh thu" value={stats.revenue} suffix="đ" prefix={<DollarCircleOutlined />} /></Card></Col>
            <Col span={6}><Card><Statistic title="Hoàn thành" value={stats.done} prefix={<CheckCircleOutlined />} /></Card></Col>
            <Col span={6}><Card><Statistic title="Đang chờ" value={stats.pending} prefix={<SyncOutlined spin={stats.pending > 0} />} /></Card></Col>
            <Col span={6}><Card><Statistic title="Tổng lịch" value={stats.total} prefix={<CalendarOutlined />} /></Card></Col>
          </Row>

          <Divider orientation="left">Đánh giá từ khách hàng</Divider>
          <Row gutter={[16, 16]}>
            {employees.map(emp => (
              <Col span={12} key={emp.id}>
                <Card title={emp.name} size="small">
                  <List
                    size="small"
                    dataSource={appointments.filter(a => a.employeeId === emp.id && a.rating)}
                    renderItem={item => (
                      <List.Item>
                        <div style={{ width: '100%' }}>
                          <Rate disabled value={item.rating} style={{ fontSize: 10 }} />
                          <p style={{ margin: '4px 0' }}>"{item.comment}"</p>
                          {item.staffReply ? (
                            <div style={{ background: '#f5f5f5', padding: 5 }}><Text type="secondary">Phản hồi: {item.staffReply}</Text></div>
                          ) : (
                            <Button size="small" type="link" onClick={() => {
                              const r = prompt('Nhập phản hồi:');
                              if (r) setAppointments(prev => prev.map(a => a.id === item.id ? { ...a, staffReply: r } : a))
                            }}>Phản hồi</Button>
                          )}
                        </div>
                      </List.Item>
                    )}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </TabPane>
      </Tabs>

      {}
      <Modal title="Thêm dịch vụ" visible={isSerModal} onCancel={() => setIsSerModal(false)} onOk={() => formSer.submit()}>
        <Form form={formSer} layout="vertical" onFinish={handleSaveService}>
          <Form.Item name="name" label="Tên dịch vụ" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="price" label="Giá (VNĐ)" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="duration" label="Thời lượng (Phút)" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>

      <Modal title="Thêm nhân viên" visible={isEmpModal} onCancel={() => setIsEmpModal(false)} onOk={() => formEmp.submit()}>
        <Form form={formEmp} layout="vertical" onFinish={handleSaveEmployee}>
          <Form.Item name="name" label="Tên nhân viên" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="limit" label="Số khách tối đa/ngày" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="schedule" label="Lịch làm (VD: 9h-17h Thứ 6)" rules={[{ required: true }]}><Input /></Form.Item>
        </Form>
      </Modal>

      <Modal title="Đặt lịch hẹn" visible={isAppModal} onCancel={() => setIsAppModal(false)} onOk={() => formApp.submit()}>
        <Form form={formApp} layout="vertical" onFinish={handleBooking}>
          <Form.Item name="serviceId" label="Dịch vụ" rules={[{ required: true }]}>
            <Select>{services.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}</Select>
          </Form.Item>
          <Form.Item name="employeeId" label="Nhân viên" rules={[{ required: true }]}>
            <Select>{employees.map(e => <Option key={e.id} value={e.id}>{e.name}</Option>)}</Select>
          </Form.Item>
          <Form.Item name="date" label="Thời gian" rules={[{ required: true }]}><DatePicker showTime style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="note" label="Ghi chú thêm"><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>

      <Modal title="Chi tiết lịch hẹn" visible={isDetailModal} onCancel={() => setIsDetailModal(false)} footer={null}>
        {selectedItem && (
          <div style={{ lineHeight: '2.5' }}>
            <p><FileTextOutlined /> <strong>Ghi chú:</strong> {selectedItem.note || "Không có ghi chú"}</p>
            <p><ClockCircleOutlined /> <strong>Thời gian:</strong> {dayjs(selectedItem.date).format('HH:mm DD/MM/YYYY')}</p>
            <p><SyncOutlined /> <strong>Trạng thái:</strong> <Tag color="blue">{selectedItem.status}</Tag></p>
          </div>
        )}
      </Modal>

      <Modal title="Đánh giá dịch vụ" visible={isRateModal} onCancel={() => setIsRateModal(false)} onOk={() => formRate.submit()}>
        <Form form={formRate} layout="vertical" onFinish={(v) => {
          setAppointments(prev => prev.map(a => a.id === selectedItem.id ? { ...a, ...v } : a));
          setIsRateModal(false);
          formRate.resetFields();
          message.success('Cảm ơn bạn đã đánh giá!');
        }}>
          <Form.Item name="rating" label="Số sao" rules={[{ required: true }]}><Rate /></Form.Item>
          <Form.Item name="comment" label="Nhận xét" rules={[{ required: true }]}><Input.TextArea /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LichHen;
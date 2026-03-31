import React, { useState, useEffect, useMemo } from 'react';
import { 
  Tabs, Table, Button, Modal, Form, Input, Select, DatePicker, Tag, Card, Row, Col, 
  Statistic, message, Space, Typography, Divider, Switch, Popconfirm, Tooltip, Badge
} from 'antd';
import { 
  TeamOutlined, SolutionOutlined, BarChartOutlined, PlusOutlined, EditOutlined, 
  DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined, SwapOutlined, HistoryOutlined,
  EyeOutlined
} from '@ant-design/icons';
import ReactApexChart from 'react-apexcharts';
import dayjs from 'dayjs';
import './index.less';

const { TabPane } = Tabs;
const { Text } = Typography;

// --- INTERFACES ---
interface Club {
  id: string;
  name: string;
  avatar: string;
  foundedDate: string;
  description: string;
  leader: string;
  isActive: boolean;
}

interface Registration {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  address: string;
  talent: string;
  clubId: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  note?: string;
  history: any[];
}

const ClubManagement: React.FC = () => {
  // --- STATE ---
  const [clubs, setClubs] = useState<Club[]>(() => JSON.parse(localStorage.getItem('clubs') || '[]'));
  const [regs, setRegs] = useState<Registration[]>(() => JSON.parse(localStorage.getItem('regs') || '[]'));
  
  // UI States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'CLUB' | 'REG' | 'APPROVE' | 'TRANSFER' | 'HISTORY' | 'VIEW_REG'>('CLUB');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [filterClubId, setFilterClubId] = useState<string>('all');

  const [form] = Form.useForm();

 
  useEffect(() => {
    localStorage.setItem('clubs', JSON.stringify(clubs));
    localStorage.setItem('regs', JSON.stringify(regs));
  }, [clubs, regs]);

  
  const handleClubSubmit = (values: any) => {
    const data = { ...values, foundedDate: values.foundedDate.format('YYYY-MM-DD') };
    if (editingItem) {
      setClubs(clubs.map(c => c.id === editingItem.id ? { ...c, ...data } : c));
      message.success('Cập nhật CLB thành công');
    } else {
      setClubs([...clubs, { ...data, id: `CLB${Date.now()}` }]);
      message.success('Thêm CLB thành công');
    }
    setIsModalOpen(false);
  };

  
  const handleRegSubmit = (values: any) => {
    if (editingItem) {
      setRegs(regs.map(r => r.id === editingItem.id ? { ...r, ...values } : r));
      message.success('Cập nhật đơn đăng ký thành công');
    } else {
      const newReg: Registration = {
        ...values,
        id: `REG${Date.now()}`,
        status: 'Pending',
        history: []
      };
      setRegs([...regs, newReg]);
      message.success('Thêm đơn đăng ký thành công');
    }
    setIsModalOpen(false);
    form.resetFields();
  };

  const handleDeleteReg = (id: string) => {
    setRegs(regs.filter(r => r.id !== id));
    message.success('Xóa đơn đăng ký thành công');
  };

  
  const handleApprove = (id: string, status: 'Approved' | 'Rejected', reason?: string) => {
    const log = {
      action: status,
      time: dayjs().format('HH:mm DD/MM/YYYY'),
      reason: reason || 'Không có'
    };
    setRegs(regs.map(r => r.id === id ? { ...r, status, note: reason, history: [...(r.history || []), log] } : r));
    message.success(`Đã ${status === 'Approved' ? 'Duyệt' : 'Từ chối'} đơn`);
    setIsModalOpen(false);
  };

  const handleBulkAction = (status: 'Approved' | 'Rejected') => {
    if (status === 'Rejected') {
      setModalType('APPROVE');
      setIsModalOpen(true);
      return;
    }
    const newRegs = regs.map(r => selectedRowKeys.includes(r.id) ? { 
      ...r, 
      status, 
      history: [...(r.history || []), { action: status, time: dayjs().format('HH:mm DD/MM/YYYY'), reason: 'Duyệt hàng loạt' }] 
    } : r);
    setRegs(newRegs);
    setSelectedRowKeys([]);
    message.success(`Đã duyệt ${selectedRowKeys.length} đơn`);
  };

  const handleBulkReject = (reason: string) => {
    const newRegs = regs.map(r => selectedRowKeys.includes(r.id) ? { 
      ...r, 
      status: 'Rejected' as const,
      note: reason,
      history: [...(r.history || []), { action: 'Rejected', time: dayjs().format('HH:mm DD/MM/YYYY'), reason: `Từ chối hàng loạt: ${reason}` }] 
    } : r);
    setRegs(newRegs);
    setSelectedRowKeys([]);
    setIsModalOpen(false);
    message.success(`Đã từ chối ${selectedRowKeys.length} đơn`);
  };

  
  const handleTransfer = (values: { targetClubId: string }) => {
    const newRegs = regs.map(r => selectedRowKeys.includes(r.id) ? { ...r, clubId: values.targetClubId } : r);
    setRegs(newRegs);
    setSelectedRowKeys([]);
    setIsModalOpen(false);
    message.success('Đã chuyển CLB cho các thành viên');
  };

  
  const chartData = useMemo(() => {
    const data: any[] = [];
    clubs.forEach(c => {
      ['Pending', 'Approved', 'Rejected'].forEach(s => {
        data.push({
          club: c.name,
          type: s,
          value: regs.filter(r => r.clubId === c.id && r.status === s).length
        });
      });
    });
    return data;
  }, [clubs, regs]);

  
  const clubColumns = [
    { title: 'Tên CLB', dataIndex: 'name', sorter: (a: any, b: any) => a.name.localeCompare(b.name) },
    { title: 'Chủ nhiệm', dataIndex: 'leader' },
    { title: 'Ngày thành lập', dataIndex: 'foundedDate' },
    { title: 'Hoạt động', dataIndex: 'isActive', render: (val: boolean) => <Tag color={val ? 'green' : 'red'}>{val ? 'Có' : 'Không'}</Tag> },
    { title: 'Thao tác', render: (_: any, record: Club) => (
      <Space>
        <Button icon={<EditOutlined />} onClick={() => { setEditingItem(record); setModalType('CLUB'); setIsModalOpen(true); form.setFieldsValue({ ...record, foundedDate: dayjs(record.foundedDate) }); }} />
        <Popconfirm title="Xóa CLB này?" onConfirm={() => setClubs(clubs.filter(c => c.id !== record.id))}><Button danger icon={<DeleteOutlined />} /></Popconfirm>
      </Space>
    )}
  ];

  const regColumns = [
    { title: 'Họ tên', dataIndex: 'fullName', sorter: (a: any, b: any) => a.fullName.localeCompare(b.fullName) },
    { title: 'Email', dataIndex: 'email' },
    { title: 'SĐT', dataIndex: 'phone' },
    { title: 'Giới tính', dataIndex: 'gender', render: (g: string) => <Tag color={g === 'Nam' ? 'blue' : g === 'Nữ' ? 'pink' : 'default'}>{g}</Tag> },
    { title: 'Địa chỉ', dataIndex: 'address', ellipsis: true },
    { title: 'Sở trường', dataIndex: 'talent', ellipsis: true },
    { title: 'CLB', render: (r: any) => clubs.find(c => c.id === r.clubId)?.name },
    { title: 'Lý do đăng ký', dataIndex: 'reason', ellipsis: true },
    { title: 'Trạng thái', dataIndex: 'status', render: (s: string) => (
      <Tag color={s === 'Pending' ? 'gold' : s === 'Approved' ? 'green' : 'red'}>{s}</Tag>
    )},
    { title: 'Ghi chú', dataIndex: 'note', ellipsis: true },
    { title: 'Thao tác', width: 200, render: (_: any, record: Registration) => (
      <Space>
        <Tooltip title="Xem chi tiết"><Button icon={<EyeOutlined />} onClick={() => { setEditingItem(record); setModalType('VIEW_REG'); setIsModalOpen(true); form.setFieldsValue(record); }} /></Tooltip>
        <Tooltip title="Chỉnh sửa"><Button icon={<EditOutlined />} onClick={() => { setEditingItem(record); setModalType('REG'); setIsModalOpen(true); form.setFieldsValue(record); }} /></Tooltip>
        <Popconfirm title="Xóa đơn đăng ký này?" onConfirm={() => handleDeleteReg(record.id)}>
          <Button danger icon={<DeleteOutlined />} />
        </Popconfirm>
        <Tooltip title="Lịch sử"><Button icon={<HistoryOutlined />} onClick={() => { setEditingItem(record); setModalType('HISTORY'); setIsModalOpen(true); }} /></Tooltip>
        {record.status === 'Pending' && (
          <>
            <Tooltip title="Duyệt"><Button type="primary" icon={<CheckCircleOutlined />} onClick={() => handleApprove(record.id, 'Approved')} /></Tooltip>
            <Tooltip title="Từ chối"><Button danger icon={<CloseCircleOutlined />} onClick={() => { setEditingItem(record); setModalType('APPROVE'); setIsModalOpen(true); }} /></Tooltip>
          </>
        )}
      </Space>
    )}
  ];

  const memberColumns = [
    { title: 'Họ tên', dataIndex: 'fullName', sorter: (a: any, b: any) => a.fullName.localeCompare(b.fullName) },
    { title: 'Email', dataIndex: 'email' },
    { title: 'SĐT', dataIndex: 'phone' },
    { title: 'Giới tính', dataIndex: 'gender', render: (g: string) => <Tag color={g === 'Nam' ? 'blue' : g === 'Nữ' ? 'pink' : 'default'}>{g}</Tag> },
    { title: 'Địa chỉ', dataIndex: 'address', ellipsis: true },
    { title: 'Sở trường', dataIndex: 'talent', ellipsis: true },
    { title: 'CLB', render: (r: any) => clubs.find(c => c.id === r.clubId)?.name },
    { title: 'Lý do đăng ký', dataIndex: 'reason', ellipsis: true },
    { title: 'Trạng thái', dataIndex: 'status', render: (s: string) => (
      <Tag color={s === 'Approved' ? 'green' : 'default'}>{s}</Tag>
    )},
  ];

  return (
    <div className="club-container">
      <Card>
        <Tabs defaultActiveKey="1">
          
          <TabPane tab={<span><TeamOutlined /> Danh sách CLB</span>} key="1">
            <div style={{ marginBottom: 16 }}><Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingItem(null); setModalType('CLUB'); setIsModalOpen(true); form.resetFields(); }}>Thêm CLB mới</Button></div>
            <Table dataSource={clubs} columns={clubColumns} rowKey="id" />
          </TabPane>

          
          <TabPane tab={<span><SolutionOutlined /> Quản lý Đơn đăng ký</span>} key="2">
            <Space style={{ marginBottom: 16 }}>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingItem(null); setModalType('REG'); setIsModalOpen(true); form.resetFields(); }}>Thêm đơn đăng ký</Button>
              <Button disabled={!selectedRowKeys.length} onClick={() => handleBulkAction('Approved')}>Duyệt {selectedRowKeys.length} đơn đã chọn</Button>
              <Button danger disabled={!selectedRowKeys.length} onClick={() => handleBulkAction('Rejected')}>Từ chối {selectedRowKeys.length} đơn đã chọn</Button>
            </Space>
            <Table 
              rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} 
              dataSource={regs} 
              columns={regColumns} 
              rowKey="id"
              scroll={{ x: 1500 }}
            />
          </TabPane>

          
          <TabPane tab={<span><TeamOutlined /> Thành viên Approved</span>} key="3">
            <div style={{ marginBottom: 16 }}>
              <Space>
                <Select value={filterClubId} onChange={setFilterClubId} style={{ width: 200 }}>
                  <Select.Option value="all">Tất cả CLB</Select.Option>
                  {clubs.map(c => <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>)}
                </Select>
                <Button disabled={!selectedRowKeys.length} icon={<SwapOutlined />} onClick={() => { setModalType('TRANSFER'); setIsModalOpen(true); }}>Chuyển CLB ({selectedRowKeys.length})</Button>
              </Space>
            </div>
            <Table 
              rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
              dataSource={regs.filter(r => r.status === 'Approved' && (filterClubId === 'all' || r.clubId === filterClubId))} 
              columns={memberColumns} 
              rowKey="id"
              scroll={{ x: 1200 }}
            />
          </TabPane>

          
          <TabPane tab={<span><BarChartOutlined /> Báo cáo thống kê</span>} key="4">
            <Row gutter={16}>
              <Col span={6}><Card><Statistic title="Tổng CLB" value={clubs.length} /></Card></Col>
              <Col span={6}><Card><Statistic title="Đang chờ" value={regs.filter(r => r.status === 'Pending').length} valueStyle={{color: '#faad14'}}/></Card></Col>
              <Col span={6}><Card><Statistic title="Đã duyệt" value={regs.filter(r => r.status === 'Approved').length} valueStyle={{color: '#52c41a'}}/></Card></Col>
              <Col span={6}><Card><Statistic title="Từ chối" value={regs.filter(r => r.status === 'Rejected').length} valueStyle={{color: '#ff4d4f'}}/></Card></Col>
            </Row>


            
            <Card title="Số đơn đăng ký theo từng CLB" style={{ marginTop: 20 }}>
              <ReactApexChart 
                type="bar"
                series={[
                  { name: 'Pending', data: chartData.filter(d => d.type === 'Pending').map(d => d.value) },
                  { name: 'Approved', data: chartData.filter(d => d.type === 'Approved').map(d => d.value) },
                  { name: 'Rejected', data: chartData.filter(d => d.type === 'Rejected').map(d => d.value) }
                ]}


                options={{
                  chart: { type: 'bar' },
                  xaxis: { categories: [...new Set(chartData.map(d => d.club))] },
                  colors: ['#faad14', '#52c41a', '#ff4d4f']
                }}
              />
            </Card>
          </TabPane>
        </Tabs>
      </Card>

      
      <Modal 
        title={
          modalType === 'CLUB' ? 'Thông tin Câu lạc bộ' : 
          modalType === 'REG' ? (editingItem ? 'Chỉnh sửa đơn đăng ký' : 'Thêm đơn đăng ký mới') :
          modalType === 'VIEW_REG' ? 'Chi tiết đơn đăng ký' :
          modalType === 'APPROVE' ? 'Lý do từ chối' : 
          modalType === 'TRANSFER' ? 'Chuyển Câu lạc bộ' : 
          'Lịch sử thao tác'
        }
        visible={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        width={modalType === 'VIEW_REG' || modalType === 'REG' ? 800 : 520}
        okButtonProps={{ style: modalType === 'VIEW_REG' ? { display: 'none' } : {} }}
      >
        <Form form={form} layout="vertical" onFinish={(values) => {
          if (modalType === 'CLUB') handleClubSubmit(values);
          if (modalType === 'REG') handleRegSubmit(values);
          if (modalType === 'APPROVE') {
            if (editingItem) {
              handleApprove(editingItem.id, 'Rejected', values.note);
            } else {
              handleBulkReject(values.note);
            }
          }
          if (modalType === 'TRANSFER') handleTransfer(values);
        }}>
          {modalType === 'CLUB' && (
            <>
              <Form.Item name="name" label="Tên CLB" rules={[{required: true}]}><Input /></Form.Item>
              <Form.Item name="leader" label="Chủ nhiệm"><Input /></Form.Item>
              <Form.Item name="foundedDate" label="Ngày thành lập"><DatePicker style={{width:'100%'}}/></Form.Item>
              <Form.Item name="description" label="Mô tả(HTML) "><Input.TextArea /></Form.Item>
              <Form.Item name="isActive" label="Hoạt động" valuePropName="checked"><Switch /></Form.Item>
            </>
          )}

          {(modalType === 'REG' || modalType === 'VIEW_REG') && (
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="fullName" label="Họ tên" rules={[{required: true}]}><Input disabled={modalType === 'VIEW_REG'} /></Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="email" label="Email" rules={[{required: true, type: 'email'}]}><Input disabled={modalType === 'VIEW_REG'} /></Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="phone" label="Số điện thoại" rules={[{required: true}]}><Input disabled={modalType === 'VIEW_REG'} /></Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="gender" label="Giới tính" rules={[{required: true}]}>
                    <Select disabled={modalType === 'VIEW_REG'}>
                      <Select.Option value="Nam">Nam</Select.Option>
                      <Select.Option value="Nữ">Nữ</Select.Option>
                      <Select.Option value="Khác">Khác</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="address" label="Địa chỉ" rules={[{required: true}]}><Input disabled={modalType === 'VIEW_REG'} /></Form.Item>
              <Form.Item name="talent" label="Sở trường" rules={[{required: true}]}><Input.TextArea rows={2} disabled={modalType === 'VIEW_REG'} /></Form.Item>
              <Form.Item name="clubId" label="Câu lạc bộ" rules={[{required: true}]}>
                <Select disabled={modalType === 'VIEW_REG'}>
                  {clubs.map(c => <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>)}
                </Select>
              </Form.Item>
              <Form.Item name="reason" label="Lý do đăng ký" rules={[{required: true}]}><Input.TextArea rows={3} disabled={modalType === 'VIEW_REG'} /></Form.Item>
              {modalType === 'VIEW_REG' && editingItem && (
                <>
                  <Form.Item label="Trạng thái">
                    <Tag color={editingItem.status === 'Pending' ? 'gold' : editingItem.status === 'Approved' ? 'green' : 'red'}>{editingItem.status}</Tag>
                  </Form.Item>
                  {editingItem.note && <Form.Item label="Ghi chú"><Text>{editingItem.note}</Text></Form.Item>}
                </>
              )}
            </>
          )}

          {modalType === 'APPROVE' && (
            <Form.Item name="note" label="Lý do từ chối" rules={[{required: true}]}>
              <Input.TextArea rows={4} placeholder="Vui lòng nhập lý do từ chối..." />
            </Form.Item>
          )}

          {modalType === 'TRANSFER' && (
            <>
              <Text>Đang chuyển CLB cho {selectedRowKeys.length} thành viên.</Text>
              <Form.Item name="targetClubId" label="Chọn CLB chuyển đến" rules={[{required: true}]}>
                <Select>{clubs.map(c => <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>)}</Select>
              </Form.Item>
            </>
          )}

          {modalType === 'HISTORY' && (
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {editingItem?.history?.length > 0 ? (
                editingItem.history.map((h: any, i: number) => (
                  <div key={i} className="history-item" style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
                    <Badge status={h.action === 'Approved' ? 'success' : 'error'} text={<Text strong>{h.action === 'Approved' ? 'Đã duyệt' : 'Đã từ chối'}</Text>} />
                    <div style={{ marginTop: 8, color: '#666' }}>
                      <div><Text strong>Thời gian:</Text> {h.time}</div>
                      <div><Text strong>Lý do:</Text> {h.reason}</div>
                    </div>
                    {i < editingItem.history.length - 1 && <Divider style={{ margin: '12px 0' }} />}
                  </div>
                ))
              ) : (
                <Text type="secondary">Chưa có lịch sử thao tác</Text>
              )}
            </div>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default ClubManagement;

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Tabs, Table, Button, Modal, Form, Input, Select, 
  DatePicker, Tag, Card, Row, Col, message, Space, 
  Typography, Divider, InputNumber, Empty, Alert, Badge 
} from 'antd';
import { 
  SearchOutlined, PlusOutlined, DatabaseOutlined, 
  AuditOutlined, SettingOutlined, EyeOutlined,DeleteOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import './index.less';

const { TabPane } = Tabs;
const { Title, Text } = Typography;
const { Option } = Select;

const DiplomaManagement: React.FC = () => {
  
  const [books, setBooks] = useState<any[]>(() => {
    const saved = localStorage.getItem('vb_books');
    return saved ? JSON.parse(saved) : [];
  });
  const [decisions, setDecisions] = useState<any[]>(() => {
    const saved = localStorage.getItem('vb_decisions');
    return saved ? JSON.parse(saved) : [];
  });
  const [formConfig, setFormConfig] = useState<any[]>(() => {
    const saved = localStorage.getItem('vb_config');
    return saved ? JSON.parse(saved) : [];
  });
  const [diplomas, setDiplomas] = useState<any[]>(() => {
    const saved = localStorage.getItem('vb_diplomas');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [searchStats, setSearchStats] = useState<Record<string, number>>({});
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'BOOK' | 'DECISION' | 'CONFIG' | 'DIPLOMA'>('BOOK');
  const [searchResults, setSearchResults] = useState<any[] | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    localStorage.setItem('vb_books', JSON.stringify(books));
    localStorage.setItem('vb_decisions', JSON.stringify(decisions));
    localStorage.setItem('vb_config', JSON.stringify(formConfig));
    localStorage.setItem('vb_diplomas', JSON.stringify(diplomas));
  }, [books, decisions, formConfig, diplomas]);


  const handleAddBook = (values: any) => {
    setBooks([...books, { id: `B${Date.now()}`, ...values, lastNumber: 0 }]);
    setModalVisible(false);
    message.success('Đã mở sổ mới');
  };

  const handleDeleteConfig = (configId: string) => {
  Modal.confirm({
    title: 'Xác nhận xóa trường thông tin?',
    content: 'Khi xóa trường này, các dữ liệu phụ lục tương ứng trong văn bằng đã cấp sẽ không hiển thị nữa.',
    okText: 'Xóa',
    okType: 'danger',
    cancelText: 'Hủy',
    onOk: () => {
      const newConfig = formConfig.filter(item => item.id !== configId);
      setFormConfig(newConfig);
      message.success('Đã xóa cấu hình trường thông tin');
    },
  });
};

  const handleIssueDiploma = (values: any) => {
    const decision = decisions.find(d => d.id === values.decisionId);
    const bookIndex = books.findIndex(b => b.id === decision.bookId);
    if (bookIndex === -1) return message.error('Lỗi: Không tìm thấy sổ!');

    const nextNumber = books[bookIndex].lastNumber + 1;
    const newDiploma = {
      ...values,
      id: `D${Date.now()}`,
      entryNumber: nextNumber,
      dob: values.dob.format('YYYY-MM-DD'),
    };

    const updatedBooks = [...books];
    updatedBooks[bookIndex].lastNumber = nextNumber;
    
    setBooks(updatedBooks);
    setDiplomas([newDiploma, ...diplomas]); 
    setModalVisible(false);
    form.resetFields();
    message.success(`Đã cấp bằng! Số vào sổ: ${nextNumber}`);
  };

  const onSearch = (values: any) => {
    const params = Object.keys(values).filter(k => values[k]);
    if (params.length < 2) return message.warning('Nhập ít nhất 2 thông tin!');

    const filtered = diplomas.filter(d => {
      return params.every(p => {
        if (p === 'dob') return d[p] === values[p].format('YYYY-MM-DD');
        return String(d[p]).toLowerCase().includes(String(values[p]).toLowerCase());
      });
    });
    setSearchResults(filtered);
    if (filtered.length > 0) {
      const qdId = filtered[0].decisionId;
      setSearchStats(prev => ({ ...prev, [qdId]: (prev[qdId] || 0) + 1 }));
    } else {
      message.info('Không tìm thấy kết quả phù hợp');
    }
  };

  const columns = [
    { title: 'Số hiệu', dataIndex: 'diplomaNo', key: 'diplomaNo' },
    { title: 'Số vào sổ', dataIndex: 'entryNumber', key: 'entryNumber' },
    { title: 'Mã SV', dataIndex: 'studentId', key: 'studentId' },
    { title: 'Họ tên', dataIndex: 'fullName', key: 'fullName' },
    { title: 'Ngày sinh', dataIndex: 'dob', key: 'dob' },
    {
      title: 'Hành động',
      render: (r: any) => (
        <Button icon={<EyeOutlined />} onClick={() => Modal.info({
          title: 'Chi tiết văn bằng',
          content: (
            <div style={{marginTop: 15}}>
              <p><b>Quyết định:</b> {decisions.find(d => d.id === r.decisionId)?.decisionNo}</p>
              {formConfig.map(f => <p key={f.id}><b>{f.label}:</b> {r[f.id] || 'N/A'}</p>)}
            </div>
          )
        })}>Xem</Button>
      )
    }
  ];

  return (
    <div className="diploma-manager">
      <Card title={<Title level={3}>Hệ thống Quản lý Văn bằng</Title>} extra={
        <Space>
          <Button icon={<SettingOutlined />} onClick={() => { setModalType('CONFIG'); setModalVisible(true); }}>Cấu hình</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setModalType('DIPLOMA'); setModalVisible(true); }}>Cấp bằng mới</Button>
        </Space>
      }>
        <Tabs defaultActiveKey="1">
          <TabPane tab="Danh sách Văn bằng" key="1">
            <Table dataSource={diplomas} columns={columns} rowKey="id" locale={{ emptyText: <Empty description="Chưa có văn bằng nào được cấp" /> }} />
          </TabPane>

          <TabPane tab="Tra cứu" key="2">
            <Card className="search-box">
              <Form layout="inline" onFinish={onSearch}>
                <Form.Item name="diplomaNo"><Input placeholder="Số hiệu" /></Form.Item>
                <Form.Item name="studentId"><Input placeholder="Mã SV" /></Form.Item>
                <Form.Item name="fullName"><Input placeholder="Họ tên" /></Form.Item>
                <Form.Item name="dob"><DatePicker placeholder="Ngày sinh" /></Form.Item>
                <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>Tìm kiếm</Button>
              </Form>
              <Text type="secondary" style={{fontSize: 12}}>* Nhập ít nhất 2 thông tin để thực hiện tra cứu</Text>
            </Card>
            {searchResults && (
              <div style={{marginTop: 20}}>
                <Divider orientation="left">Kết quả tìm kiếm</Divider>
                <Table dataSource={searchResults} columns={columns} rowKey="id" />
              </div>
            )}
          </TabPane>

          <TabPane tab="Sổ & Quyết định" key="3">
            <Row gutter={16}>
              <Col span={12}>
                <Card title="Sổ văn bằng" size="small" extra={<Button type="link" onClick={() => {setModalType('BOOK'); setModalVisible(true)}}>Mở sổ</Button>}>
                  <Table size="small" dataSource={books} pagination={false} columns={[{title: 'Năm', dataIndex: 'year'}, {title: 'Số cuối', dataIndex: 'lastNumber'}]} />
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Quyết định" size="small" extra={<Button type="link" onClick={() => {setModalType('DECISION'); setModalVisible(true)}}>Thêm QĐ</Button>}>
                  <Table size="small" dataSource={decisions} columns={[{title: 'Số QĐ', dataIndex: 'decisionNo'}, {title: 'Lượt xem', render: r => <Badge count={searchStats[r.id] || 0} showZero color="orange" />}]} />
                </Card>
              </Col>
            </Row>
          </TabPane>
        </Tabs>
      </Card>

      {/* --- MODAL --- */}
      <Modal 
        title={modalType === 'DIPLOMA' ? "Cấp văn bằng" : "Thêm mới"} 
        visible={modalVisible} 
        onCancel={() => setModalVisible(false)} 
        onOk={() => form.submit()}
        width={modalType === 'DIPLOMA' ? 700 : 400}
      >
        <Form form={form} layout="vertical" onFinish={
          modalType === 'BOOK' ? handleAddBook : 
          modalType === 'DECISION' ? (v) => {setDecisions([...decisions, {...v, id: `Q${Date.now()}`}]); setModalVisible(false)} :
          modalType === 'CONFIG' ? (v) => {setFormConfig([...formConfig, {...v, id: `F${Date.now()}`}]); setModalVisible(false)} : handleIssueDiploma
        }>
          {modalType === 'BOOK' && <Form.Item name="year" label="Năm sổ"><InputNumber style={{width:'100%'}} min={2000}/></Form.Item>}
          {modalType === 'DECISION' && (
            <>
              <Form.Item name="decisionNo" label="Số QĐ"><Input /></Form.Item>
              <Form.Item name="bookId" label="Thuộc sổ"><Select>{books.map(b => <Option key={b.id} value={b.id}>{b.year}</Option>)}</Select></Form.Item>
            </>
          )}
         {modalType === 'CONFIG' && (
  <>
    <Divider orientation="left">Thêm trường mới</Divider>
    <Form.Item name="label" label="Tên trường (VD: Dân tộc, Nơi sinh)" rules={[{required: true}]}>
      <Input placeholder="Nhập tên hiển thị" />
    </Form.Item>
    <Form.Item name="type" label="Kiểu dữ liệu" rules={[{required: true}]}>
      <Select placeholder="Chọn kiểu">
        <Option value="String">Văn bản (String)</Option>
        <Option value="Number">Số (Number)</Option>
        <Option value="Date">Ngày tháng (Date)</Option>
      </Select>
    </Form.Item>

    <Divider orientation="left">Danh sách cấu hình hiện tại</Divider>
    <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #f0f0f0', padding: '8px' }}>
      {formConfig.length === 0 ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có cấu hình" /> : (
        formConfig.map(field => (
          <div key={field.id} style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            padding: '8px',
            borderBottom: '1px solid #f0f0f0' 
          }}>
            <span>
              <b>{field.label}</b> <Tag color="blue" style={{marginLeft: 8}}>{field.type}</Tag>
            </span>
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />} 
              onClick={() => handleDeleteConfig(field.id)}
            />
          </div>
        ))
      )}
    </div>
  </>
)}
          {modalType === 'DIPLOMA' && (
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="decisionId" label="Quyết định" rules={[{required: true}]}><Select>{decisions.map(d => <Option key={d.id} value={d.id}>{d.decisionNo}</Option>)}</Select></Form.Item>
                <Form.Item name="diplomaNo" label="Số hiệu"><Input /></Form.Item>
                <Form.Item name="studentId" label="Mã SV"><Input /></Form.Item>
                <Form.Item name="fullName" label="Họ tên"><Input /></Form.Item>
                <Form.Item name="dob" label="Ngày sinh"><DatePicker style={{width:'100%'}}/></Form.Item>
              </Col>
              <Col span={12}>
                <Divider>Trường bổ sung</Divider>
                {formConfig.map(f => (
                  <Form.Item key={f.id} name={f.id} label={f.label}>
                    {f.type === 'Number' ? <InputNumber style={{width:'100%'}} min={0}/> : f.type === 'Date' ? <DatePicker style={{width:'100%'}}/> : <Input />}
                  </Form.Item>
                ))}
              </Col>
            </Row>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default DiplomaManagement;
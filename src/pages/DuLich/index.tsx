import React, { useState, useEffect, useMemo } from 'react';
import { 
  Layout, Menu, Card, Row, Col, Input, Select, Rate, Tag, Button, 
  Modal, Form, Table, InputNumber, Space, Statistic, Progress, 
  Alert, Empty, Typography, Divider, Popconfirm,Avatar
} from 'antd';
import { 
  CompassOutlined, CalendarOutlined, PieChartOutlined, ToolOutlined,
  PlusOutlined, DeleteOutlined, EnvironmentOutlined, EditOutlined,
  WarningOutlined, ThunderboltOutlined
} from '@ant-design/icons';
import Chart from 'react-apexcharts';
import './index.less';

const { Header, Content } = Layout;
const { Title, Text } = Typography;


interface Destination {
  id: string;
  name: string;
  type: 'Beach' | 'Mountain' | 'City';
  image: string;
  rating: number;
  foodCost: number;
  stayCost: number;
  travelCost: number;
  desc: string;
}

interface TripItem {
  id: string;
  destId: string;
  day: number;
}

const TravelPlanner: React.FC = () => {
  
  const [destinations, setDestinations] = useState<Destination[]>(() => {
    const saved = localStorage.getItem('travel_dests');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Phú Quốc', type: 'Beach', rating: 5, foodCost: 600, stayCost: 1500, travelCost: 800, image: 'https://ik.imagekit.io/tvlk/blog/2025/05/canh-dep-phu-quoc-cover.png?tr=q-70,c-at_max,w-500,h-250,dpr-2', desc: 'Đảo ngọc thiên đường' },
      { id: '2', name: 'Đà Lạt', type: 'Mountain', rating: 4, foodCost: 400, stayCost: 700, travelCost: 500, image: 'https://hoanghamobile.com/tin-tuc/wp-content/uploads/2024/07/anh-da-lat.jpg', desc: 'Thành phố ngàn hoa' }
    ];
  });

  const [myTrip, setMyTrip] = useState<TripItem[]>(() => JSON.parse(localStorage.getItem('myTrip_data') || '[]'));
  const [activeTab, setActiveTab] = useState('explore');
  const [filterType, setFilterType] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();
  const budgetLimit = 8000; 

  
  useEffect(() => {
    localStorage.setItem('travel_dests', JSON.stringify(destinations));
    localStorage.setItem('myTrip_data', JSON.stringify(myTrip));
  }, [destinations, myTrip]);

  
  const totals = useMemo(() => {
    return myTrip.reduce((acc, curr) => {
      const d = destinations.find(x => x.id === curr.destId);
      if (d) {
        acc.food += d.foodCost;
        acc.stay += d.stayCost;
        acc.move += d.travelCost;
        acc.all += (d.foodCost + d.stayCost + d.travelCost);
      }
      return acc;
    }, { food: 0, stay: 0, move: 0, all: 0 });
  }, [myTrip, destinations]);

 
  const DestinationCard = ({ item }: { item: Destination }) => (
    <Col xs={24} sm={12} lg={8}>
      <Card
        className="destination-card"
        cover={<img alt={item.name} src={item.image} />}
        actions={[
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setMyTrip([...myTrip, { id: Date.now().toString(), destId: item.id, day: 1 }])}>
            Thêm lịch trình
          </Button>
        ]}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>{item.type.toUpperCase()}</Text>
            <Title level={5} style={{ margin: '4px 0' }}>{item.name}</Title>
          </div>
          <Tag color="cyan"><ThunderboltOutlined /> {item.rating}</Tag>
        </div>
        <Text italic type="secondary">{item.desc}</Text>
      </Card>
    </Col>
  );

  return (
    <Layout className="travel-app-container">
      <Header className="app-header">
        <div className="logo">TRAVEL.PTIT ✈️</div>
        <Menu 
          mode="horizontal" 
          selectedKeys={[activeTab]} 
          onClick={({ key }) => setActiveTab(key)}
          items={[
            { key: 'explore', icon: <CompassOutlined />, label: 'Khám phá' },
            { key: 'plan', icon: <CalendarOutlined />, label: 'Lịch trình' },
            { key: 'budget', icon: <PieChartOutlined />, label: 'Ngân sách' },
            { key: 'admin', icon: <ToolOutlined />, label: 'Admin' },
          ]}
        />
      </Header>

      <Content className="main-content">
       
        {activeTab === 'explore' && (
          <>
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <Title level={2}>Điểm đến nổi bật</Title>
              <Select defaultValue="All" style={{ width: 150 }} onChange={setFilterType}>
                <Select.Option value="All">Tất cả điểm đến</Select.Option>
                <Select.Option value="Beach">Vùng biển</Select.Option>
                <Select.Option value="Mountain">Vùng núi</Select.Option>
                <Select.Option value="City">Thành phố</Select.Option>
              </Select>
            </div>
            <Row gutter={[20, 20]}>
              {destinations.filter(d => filterType === 'All' || d.type === filterType).map(d => (
                <DestinationCard key={d.id} item={d} />
              ))}
            </Row>
          </>
        )}

        
        {activeTab === 'plan' && (
          <Row gutter={24}>
            <Col xs={24} lg={16}>
              <Title level={3}>Kế hoạch của bạn</Title>
              {myTrip.length === 0 ? <Empty description="Bạn chưa chọn điểm đến nào!" /> : (
                myTrip.map((item, idx) => {
                  const d = destinations.find(x => x.id === item.destId);
                  return d && (
                    <Card key={item.id} style={{ marginBottom: 16, borderRadius: 10 }}>
                      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                        <Space align="start">
                          <Avatar shape="square" size={64} src={d.image} />
                          <div>
                            <Text strong>Ngày {idx + 1}: {d.name}</Text>
                            <br />
                            <Text type="secondary" style={{ fontSize: 12 }} >{d.desc}</Text>
                          </div>
                        </Space>
                        <Button type="text" danger icon={<DeleteOutlined />} onClick={() => setMyTrip(myTrip.filter(t => t.id !== item.id))} />
                      </Space>
                    </Card>
                  );
                })
              )}
            </Col>
            <Col xs={24} lg={8}>
              <Card className="budget-summary-card" title="Dự toán chi phí">
                <Statistic title="Tổng ngân sách dự kiến" value={totals.all} suffix="VNĐ" valueStyle={{ color: '#1890ff' }} />
                <Divider />
                <Progress 
                  percent={Math.min(100, (totals.all / budgetLimit) * 100)} 
                  status={totals.all > budgetLimit ? "exception" : "active"} 
                />
                <Text type="secondary" style={{ fontSize: 12 }}>Giới hạn cho phép: {budgetLimit}k VNĐ</Text>
              </Card>
            </Col>
          </Row>
        )}

        
        {activeTab === 'budget' && (
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Card title="Cơ cấu chi tiêu" style={{ borderRadius: 12 }}>
                <Chart
                  type="donut"
                  series={[totals.food, totals.stay, totals.move]}
                  options={{
                    labels: ['Ăn uống', 'Lưu trú', 'Di chuyển'],
                    colors: ['#ff4d4f', '#1890ff', '#52c41a'],
                  }}
                />
              </Card>
            </Col>
            <Col xs={24} md={12}>
              {totals.all > budgetLimit && (
                <Alert
                  message="Vượt định mức chi phí!"
                  description={`Bạn đang vượt quá ${totals.all - budgetLimit}k VNĐ. Hãy cân nhắc giảm bớt điểm đến.`}
                  type="error"
                  showIcon
                  icon={<WarningOutlined />}
                />
              )}
              <Card title="Chi tiết từng hạng mục" style={{ marginTop: 20, borderRadius: 12 }}>
                <Statistic title="Ăn uống" value={totals.food} prefix="🍱" />
                <Statistic title="Lưu trú" value={totals.stay} prefix="🏨" />
                <Statistic title="Di chuyển" value={totals.move} prefix="🚗" />
              </Card>
            </Col>
          </Row>
        )}

        {/* TAB 4: ADMIN */}
        {activeTab === 'admin' && (
          <Card style={{ borderRadius: 12 }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)} style={{ marginBottom: 20 }}>
              Thêm điểm đến mới
            </Button>
            <Table 
              className="admin-table"
              dataSource={destinations} 
              scroll={{ x: 900 }}
              columns={[
                { title: 'Ảnh', dataIndex: 'image', render: (img) => <Avatar shape="square" size={50} src={img} /> },
                { title: 'Điểm đến', dataIndex: 'name', key: 'name', fixed: 'left' },
                { title: 'Loại', dataIndex: 'type', render: (t) => <Tag>{t}</Tag> },
                { title: 'Ăn', dataIndex: 'foodCost', render: (v) => `${v}k` },
                { title: 'Ở', dataIndex: 'stayCost', render: (v) => `${v}k` },
                { title: 'Xe', dataIndex: 'travelCost', render: (v) => `${v}k` },
                { title: 'Thao tác', render: (_, rec) => (
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => {
                      setEditingId(rec.id);
                      form.setFieldsValue(rec);
                      setIsModalOpen(true);
                    }} />
                    <Popconfirm title="Xóa?" onConfirm={() => setDestinations(destinations.filter(d => d.id !== rec.id))}>
                      <Button size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </Space>
                )}
              ]}
            />
          </Card>
        )}
      </Content>

      
      <Modal 
        title={editingId ? "Chỉnh sửa điểm đến" : "Thêm điểm đến mới"} 
        visible={isModalOpen} 
        onCancel={() => { 
          setIsModalOpen(false); 
          setEditingId(null);
          form.resetFields(); 
        }} 
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={(v) => {
          const newDest = { 
            ...v, 
            id: editingId || Date.now().toString(),
            image: v.image || 'https://images.unsplash.com/photo-1500835595367-9917d4c50dd1?w=400' 
          };
          
          if (editingId) {
            // Mode chỉnh sửa
            setDestinations(destinations.map(d => d.id === editingId ? newDest : d));
          } else {
            // Mode thêm mới
            setDestinations([...destinations, newDest]);
          }
          
          setIsModalOpen(false);
          setEditingId(null);
          form.resetFields();
        }}>
          <Form.Item name="name" label="Tên địa điểm" rules={[{required: true, message: 'Vui lòng nhập tên'}]}><Input placeholder="Vd: Phú Quốc" /></Form.Item>
          <Form.Item name="type" label="Loại hình" rules={[{required: true}]}><Select placeholder="Chọn loại hình"><Select.Option value="Beach">Biển</Select.Option><Select.Option value="Mountain">Núi</Select.Option><Select.Option value="City">Thành phố</Select.Option></Select></Form.Item>
          <Form.Item name="desc" label="Mô tả" rules={[{required: true}]}><Input placeholder="Vd: Đảo ngọc thiên đường" /></Form.Item>
          <Form.Item name="rating" label="Đánh giá" initialValue={5} rules={[{required: true}]}><InputNumber min={0} max={5} style={{width:'100%'}} /></Form.Item>
          <Form.Item name="image" label="URL Hình ảnh"><Input placeholder="https://..." /></Form.Item>
          <Row gutter={10}>
            <Col span={8}><Form.Item name="foodCost" label="Ăn (k)" rules={[{required: true}]}><InputNumber min={0} style={{width:'100%'}} placeholder="0"/></Form.Item></Col>
            <Col span={8}><Form.Item name="stayCost" label="Ở (k)" rules={[{required: true}]}><InputNumber min={0} style={{width:'100%'}} placeholder="0"/></Form.Item></Col>
            <Col span={8}><Form.Item name="travelCost" label="Xe (k)" rules={[{required: true}]}><InputNumber min={0} style={{width:'100%'}} placeholder="0"/></Form.Item></Col>
          </Row>
        </Form>
      </Modal>
    </Layout>
  );
};

export default TravelPlanner;
import React, { useState, useEffect, useMemo } from 'react';
import {
  Layout, Menu, Card, Row, Col, Input, Select, Rate, Tag, Button,
  Modal, Form, Table, InputNumber, Space, Statistic, Progress,
  Alert, Empty, Typography, Divider, Popconfirm, Avatar, Upload,
  Tabs, DatePicker, message, Badge, TimePicker
} from 'antd';
import {
  CompassOutlined, CalendarOutlined, PieChartOutlined, ToolOutlined,
  PlusOutlined, DeleteOutlined, EnvironmentOutlined, EditOutlined,
  WarningOutlined, ThunderboltOutlined, UploadOutlined, BarChartOutlined,
  ArrowUpOutlined, ArrowDownOutlined, ClockCircleOutlined, DollarOutlined
} from '@ant-design/icons';
import Chart from 'react-apexcharts';
import dayjs from 'dayjs';
import 'dayjs/locale/vi'; 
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
  visitTime: number; 
  createdAt: string;
}

interface TripItem {
  id: string;
  destId: string;
  day: number;
  date: string; 
  notes: string; 
  startTime: string; 
  endTime: string; 
}

const TravelPlanner: React.FC = () => {
  
  const [destinations, setDestinations] = useState<Destination[]>(() => {
    const saved = localStorage.getItem('travel_dests');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Phú Quốc', type: 'Beach', rating: 5, foodCost: 600, stayCost: 1500, travelCost: 800, image: 'https://ik.imagekit.io/tvlk/blog/2025/05/canh-dep-phu-quoc-cover.png?tr=q-70,c-at_max,w-500,h-250,dpr-2', desc: 'Đảo ngọc thiên đường với bãi biển tuyệt đẹp', visitTime: 3, createdAt: '2024-01-01' },
      { id: '2', name: 'Đà Lạt', type: 'Mountain', rating: 4, foodCost: 400, stayCost: 700, travelCost: 500, image: 'https://hoanghamobile.com/tin-tuc/wp-content/uploads/2024/07/anh-da-lat.jpg', desc: 'Thành phố ngàn hoa với khí hậu mát mẻ', visitTime: 2, createdAt: '2024-01-02' },
      { id: '3', name: 'Hà Nội', type: 'City', rating: 4, foodCost: 300, stayCost: 800, travelCost: 200, image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=400', desc: 'Thủ đô nghìn năm văn hiến', visitTime: 2, createdAt: '2024-01-03' },
      { id: '4', name: 'Sapa', type: 'Mountain', rating: 5, foodCost: 350, stayCost: 600, travelCost: 400, image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400', desc: 'Thị trấn sương mù với ruộng bậc thang', visitTime: 1, createdAt: '2024-01-04' },
      { id: '5', name: 'Nha Trang', type: 'Beach', rating: 4, foodCost: 500, stayCost: 1200, travelCost: 600, image: 'https://images.unsplash.com/photo-1501436513145-30f24e19fcc8?w=400', desc: 'Thành phố biển với vịnh đẹp nhất Việt Nam', visitTime: 2, createdAt: '2024-01-05' },
      { id: '6', name: 'Hội An', type: 'City', rating: 5, foodCost: 400, stayCost: 900, travelCost: 300, image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=400', desc: 'Phố cổ với đèn lồng và kiến trúc cổ', visitTime: 1, createdAt: '2024-01-06' }
    ];
  });

  const [myTrip, setMyTrip] = useState<TripItem[]>(() => {
    try {
      const saved = localStorage.getItem('myTrip_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migrate old data to new format
        return parsed.map((item: any) => ({
          ...item,
          startTime: item.startTime || '08:00',
          endTime: item.endTime || '10:00',
          notes: item.notes || ''
        }));
      }
    } catch (error) {
      console.warn('Error loading trip data, using default:', error);
    }
    return [];
  });
  const [activeTab, setActiveTab] = useState('explore');
  const [filterType, setFilterType] = useState('All');
  const [sortBy, setSortBy] = useState<'rating' | 'price' | 'name'>('rating');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [timeModalOpen, setTimeModalOpen] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [form] = Form.useForm();
  const [timeForm] = Form.useForm();
  const budgetLimit = 8000; 

  
  useEffect(() => {
    localStorage.setItem('travel_dests', JSON.stringify(destinations));
    localStorage.setItem('myTrip_data', JSON.stringify(myTrip));
  }, [destinations, myTrip]);

  // Debounce search text
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  
  const totals = useMemo(() => {
    return myTrip.reduce((acc, curr) => {
      const d = destinations.find(x => x.id === curr.destId);
      if (d) {
        acc.food += d.foodCost;
        acc.stay += d.stayCost;
        acc.move += d.travelCost;
        acc.all += (d.foodCost + d.stayCost + d.travelCost);
        acc.visitTime += d.visitTime;
      }
      return acc;
    }, { food: 0, stay: 0, move: 0, all: 0, visitTime: 0 });
  }, [myTrip, destinations]);

  // Tối ưu hóa performance với useMemo
  const filteredDestinations = useMemo(() => {
    try {
      let filtered = destinations.filter(d =>
        (filterType === 'All' || d.type === filterType) &&
        d.name.toLowerCase().includes(debouncedSearchText.toLowerCase())
      );

      filtered.sort((a, b) => {
        let aVal, bVal;
        switch (sortBy) {
          case 'rating':
            aVal = a.rating;
            bVal = b.rating;
            break;
          case 'price':
            aVal = a.foodCost + a.stayCost + a.travelCost;
            bVal = b.foodCost + b.stayCost + b.travelCost;
            break;
          case 'name':
            aVal = a.name;
            bVal = b.name;
            break;
          default:
            return 0;
        }

        if (typeof aVal === 'string') {
          const bValStr = String(bVal);
          return sortOrder === 'asc' ? aVal.localeCompare(bValStr) : bValStr.localeCompare(aVal);
        }
        return sortOrder === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
      });

      return filtered;
    } catch (error) {
      console.warn('Error filtering destinations:', error);
      return destinations;
    }
  }, [destinations, filterType, debouncedSearchText, sortBy, sortOrder]);

  // Thống kê cho admin
  const stats = useMemo(() => {
    const totalTrips = myTrip.length;
    const totalRevenue = totals.all;
    const avgRating = destinations.reduce((sum, d) => sum + d.rating, 0) / destinations.length;
    const popularDest = destinations.reduce((max, d) => {
      const count = myTrip.filter(t => t.destId === d.id).length;
      return count > max.count ? { dest: d, count } : max;
    }, { dest: destinations[0], count: 0 });

    return { totalTrips, totalRevenue, avgRating, popularDest };
  }, [myTrip, totals, destinations]);

  const DestinationCard = React.memo(({ item }: { item: Destination }) => {
    const handleAddTrip = React.useCallback(() => {
      const lastTrip = myTrip.sort((a, b) => a.day - b.day)[myTrip.length - 1];
      let suggestedTime = { startTime: '08:00', endTime: '10:00' };

      if (lastTrip) {
        const lastDest = destinations.find(d => d.id === lastTrip.destId);
        if (lastDest) {
          try {
            const endTimeStr = lastTrip.endTime || '10:00';
            const endTime = dayjs(`2000-01-01 ${endTimeStr}`);
            const newStartTime = endTime.add(1, 'hour');
            const newEndTime = newStartTime.add(item.visitTime, 'hour');
            suggestedTime = {
              startTime: newStartTime.format('HH:mm'),
              endTime: newEndTime.format('HH:mm')
            };
          } catch (error) {
            console.warn('Error calculating time:', error);
          }
        }
      }

      const newItem: TripItem = {
        id: Date.now().toString(),
        destId: item.id,
        day: myTrip.length + 1,
        date: new Date().toISOString().split('T')[0],
        notes: '',
        startTime: suggestedTime.startTime,
        endTime: suggestedTime.endTime
      };
      setMyTrip([...myTrip, newItem]);
      message.success(`Đã thêm ${item.name} vào lịch trình!`);
    }, [myTrip, destinations, item.id, item.visitTime, item.name]);

    return (
      <Col xs={24} sm={12} lg={8}>
        <Card
          className="destination-card"
          cover={<img alt={item.name} src={item.image} />}
          actions={[
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAddTrip}>
              Thêm lịch trình
            </Button>
          ]}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>{item.type.toUpperCase()}</Text>
              <Title level={5} style={{ margin: '4px 0' }}>{item.name}</Title>
            </div>
            <Tag color="cyan"><ThunderboltOutlined /> {item.rating}</Tag>
          </div>
          <Text italic type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>{item.desc}</Text>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Space>
              <Text type="secondary" style={{ fontSize: 12 }}><ClockCircleOutlined /> {item.visitTime}h</Text>
              <Text type="secondary" style={{ fontSize: 12 }}><DollarOutlined /> {(item.foodCost + item.stayCost + item.travelCost)}k</Text>
            </Space>
          </div>
        </Card>
      </Col>
    );
  });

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
          style={{ borderBottom: 'none' }}
        />
      </Header>

      <Content className="main-content">
       
        {activeTab === 'explore' && (
          <>
            <div style={{ marginBottom: 24, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
              <Title level={2} style={{ margin: 0 }}>Điểm đến nổi bật</Title>
              <Input
                placeholder="Tìm kiếm điểm đến..."
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                style={{ width: 200, marginRight: 16 }}
                allowClear
              />
              <Select value={filterType} style={{ width: 150 }} onChange={setFilterType}>
                <Select.Option value="All">Tất cả điểm đến</Select.Option>
                <Select.Option value="Beach">Vùng biển</Select.Option>
                <Select.Option value="Mountain">Vùng núi</Select.Option>
                <Select.Option value="City">Thành phố</Select.Option>
              </Select>
              <Select value={sortBy} style={{ width: 120 }} onChange={(value: any) => setSortBy(value)}>
                <Select.Option value="rating">Đánh giá</Select.Option>
                <Select.Option value="price">Giá cả</Select.Option>
                <Select.Option value="name">Tên</Select.Option>
              </Select>
              <Button
                icon={sortOrder === 'asc' ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              >
                {sortOrder === 'asc' ? 'Tăng dần' : 'Giảm dần'}
              </Button>
              <Button
                danger
                onClick={() => {
                  localStorage.removeItem('travel_dests');
                  localStorage.removeItem('myTrip_data');
                  setDestinations([
                    { id: '1', name: 'Phú Quốc', type: 'Beach', rating: 5, foodCost: 600, stayCost: 1500, travelCost: 800, image: 'https://ik.imagekit.io/tvlk/blog/2025/05/canh-dep-phu-quoc-cover.png?tr=q-70,c-at_max,w-500,h-250,dpr-2', desc: 'Đảo ngọc thiên đường với bãi biển tuyệt đẹp', visitTime: 3, createdAt: '2024-01-01' },
                    { id: '2', name: 'Đà Lạt', type: 'Mountain', rating: 4, foodCost: 400, stayCost: 700, travelCost: 500, image: 'https://hoanghamobile.com/tin-tuc/wp-content/uploads/2024/07/anh-da-lat.jpg', desc: 'Thành phố ngàn hoa với khí hậu mát mẻ', visitTime: 2, createdAt: '2024-01-02' }
                  ]);
                  setMyTrip([]);
                  message.success('Đã reset dữ liệu!');
                }}
              >
                Reset dữ liệu
              </Button>
            </div>
            <Row gutter={[20, 20]}>
              {filteredDestinations.map(d => (
                <DestinationCard key={d.id} item={d} />
              ))}
            </Row>
          </>
        )}

        {activeTab === 'plan' && (
          <Row gutter={24}>
            <Col xs={24} lg={16}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Title level={3} style={{ margin: 0 }}>Kế hoạch của bạn</Title>
                <Space>
                  <Text>Tổng thời gian: <strong>{totals.visitTime}h</strong></Text>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setActiveTab('explore')}>
                    Thêm điểm đến
                  </Button>
                </Space>
              </div>

              {myTrip.length === 0 ? (
                <Empty description="Bạn chưa chọn điểm đến nào!" />
              ) : (
                myTrip
                  .sort((a, b) => a.day - b.day)
                  .map((item, idx) => {
                    const d = destinations.find(x => x.id === item.destId);
                    const nextItem = myTrip.find(t => t.day === item.day + 1);
                    const travelTime = nextItem ? '1h di chuyển' : '';

                    return d && (
                      <Card key={item.id} style={{ marginBottom: 16, borderRadius: 10 }}>
                        <Row gutter={16} align="middle">
                          <Col xs={4} sm={3}>
                            <Avatar shape="square" size={60} src={d.image} />
                          </Col>
                          <Col xs={14} sm={15}>
                            <div>
                              <Title level={5} style={{ margin: 0 }}>Ngày {item.day}: {d.name}</Title>
                              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                                {d.desc}
                              </Text>
                              <Space style={{ marginTop: 4 }}>
                                <Tag><ClockCircleOutlined /> {item.startTime || '08:00'} - {item.endTime || '10:00'}</Tag>
                                <Tag color="green"><DollarOutlined /> {(d.foodCost + d.stayCost + d.travelCost)}k</Tag>
                                {travelTime && <Tag color="orange">{travelTime}</Tag>}
                              </Space>
                              {item.notes && (
                                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                                  📝 {item.notes}
                                </Text>
                              )}
                            </div>
                          </Col>
                          <Col xs={6} sm={6}>
                            <Space direction="vertical" size="small">
                              <Button 
                                size="small" 
                                type="text" 
                                icon={<EditOutlined />} 
                                onClick={() => {
                                  setEditingTripId(item.id);
                                  timeForm.setFieldsValue({
                                    startTime: dayjs(`2000-01-01 ${item.startTime || '08:00'}`),
                                    endTime: dayjs(`2000-01-01 ${item.endTime || '10:00'}`),
                                    notes: item.notes || ''
                                  });
                                  setTimeModalOpen(true);
                                }}
                              />
                              <Button 
                                size="small" 
                                type="text" 
                                danger 
                                icon={<DeleteOutlined />} 
                                onClick={() => {
                                  setMyTrip(myTrip.filter(t => t.id !== item.id));
                                  message.success('Đã xóa khỏi lịch trình!');
                                }} 
                              />
                              <Button 
                                size="small" 
                                type="text" 
                                icon={<ArrowUpOutlined />} 
                                disabled={idx === 0} 
                                onClick={() => {
                                  const newTrip = [...myTrip];
                                  [newTrip[idx], newTrip[idx-1]] = [newTrip[idx-1], newTrip[idx]];
                                  newTrip[idx].day = idx + 1;
                                  newTrip[idx-1].day = idx;
                                  setMyTrip(newTrip);
                                }}
                              />
                              <Button 
                                size="small" 
                                type="text" 
                                icon={<ArrowDownOutlined />} 
                                disabled={idx === myTrip.length - 1} 
                                onClick={() => {
                                  const newTrip = [...myTrip];
                                  [newTrip[idx], newTrip[idx+1]] = [newTrip[idx+1], newTrip[idx]];
                                  newTrip[idx].day = idx + 1;
                                  newTrip[idx+1].day = idx + 2;
                                  setMyTrip(newTrip);
                                }}
                              />
                            </Space>
                          </Col>
                        </Row>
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
                <Divider />
                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>🍱 Ăn uống:</Text>
                    <Text strong>{totals.food}k</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>🏨 Lưu trú:</Text>
                    <Text strong>{totals.stay}k</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>🚗 Di chuyển:</Text>
                    <Text strong>{totals.move}k</Text>
                  </div>
                </Space>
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
          <Tabs defaultActiveKey="manage" size="large">
            <Tabs.TabPane tab={<span><ToolOutlined />Quản lý điểm đến</span>} key="manage">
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
                    { title: 'Rating', dataIndex: 'rating', render: (r) => <Rate disabled defaultValue={r} style={{ fontSize: 12 }} /> },
                    { title: 'Ăn', dataIndex: 'foodCost', render: (v) => `${v}k` },
                    { title: 'Ở', dataIndex: 'stayCost', render: (v) => `${v}k` },
                    { title: 'Xe', dataIndex: 'travelCost', render: (v) => `${v}k` },
                    { title: 'Thời gian', dataIndex: 'visitTime', render: (v) => `${v}h` },
                    { title: 'Thao tác', render: (_, rec) => (
                      <Space>
                        <Button size="small" icon={<EditOutlined />} onClick={() => {
                          setEditingId(rec.id);
                          form.setFieldsValue(rec);
                          setIsModalOpen(true);
                        }} />
                        <Popconfirm title="Xóa?" onConfirm={() => {
                          setDestinations(destinations.filter(d => d.id !== rec.id));
                          message.success('Đã xóa điểm đến!');
                        }}>
                          <Button size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </Space>
                    )}
                  ]}
                />
              </Card>
            </Tabs.TabPane>

            <Tabs.TabPane tab={<span><BarChartOutlined />Thống kê</span>} key="stats">
              <Row gutter={24}>
                <Col xs={24} md={6}>
                  <Card>
                    <Statistic title="Tổng điểm đến" value={destinations.length} prefix={<EnvironmentOutlined />} />
                  </Card>
                </Col>
                <Col xs={24} md={6}>
                  <Card>
                    <Statistic title="Lịch trình đã tạo" value={stats.totalTrips} prefix={<CalendarOutlined />} />
                  </Card>
                </Col>
                <Col xs={24} md={6}>
                  <Card>
                    <Statistic title="Tổng doanh thu" value={stats.totalRevenue} suffix="k VNĐ" prefix={<DollarOutlined />} />
                  </Card>
                </Col>
                <Col xs={24} md={6}>
                  <Card>
                    <Statistic title="Đánh giá trung bình" value={stats.avgRating.toFixed(1)} prefix={<ThunderboltOutlined />} />
                  </Card>
                </Col>
              </Row>

              <Row gutter={24} style={{ marginTop: 24 }}>
                <Col xs={24} md={12}>
                  <Card title="Điểm đến phổ biến nhất">
                    {stats.popularDest.dest ? (
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar shape="square" size={60} src={stats.popularDest.dest.image} style={{ marginRight: 12 }} />
                        <div>
                          <Title level={4} style={{ margin: 0 }}>{stats.popularDest.dest.name}</Title>
                          <Text type="secondary">{stats.popularDest.dest.desc}</Text>
                          <div style={{ marginTop: 4 }}>
                            <Badge count={`${stats.popularDest.count} lần`} style={{ backgroundColor: '#52c41a' }} />
                          </div>
                        </div>
                      </div>
                    ) : <Empty />}
                  </Card>
                </Col>
                <Col xs={24} md={12}>
                  <Card title="Phân bổ chi phí">
                    <Chart
                      type="bar"
                      height={200}
                      series={[{
                        name: 'Chi phí (k VNĐ)',
                        data: [totals.food, totals.stay, totals.move]
                      }]}
                      options={{
                        chart: { type: 'bar' },
                        plotOptions: { bar: { horizontal: true } },
                        xaxis: { categories: ['Ăn uống', 'Lưu trú', 'Di chuyển'] },
                        colors: ['#ff4d4f', '#1890ff', '#52c41a']
                      }}
                    />
                  </Card>
                </Col>
              </Row>
            </Tabs.TabPane>
          </Tabs>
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
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={(v) => {
          const newDest: Destination = { 
            ...v, 
            id: editingId || Date.now().toString(),
            image: v.image || 'https://images.unsplash.com/photo-1500835595367-9917d4c50dd1?w=400',
            createdAt: editingId ? destinations.find(d => d.id === editingId)?.createdAt || new Date().toISOString() : new Date().toISOString()
          };
          
          if (editingId) {
            setDestinations(destinations.map(d => d.id === editingId ? newDest : d));
            message.success('Đã cập nhật điểm đến!');
          } else {
            setDestinations([...destinations, newDest]);
            message.success('Đã thêm điểm đến mới!');
          }
          
          setIsModalOpen(false);
          setEditingId(null);
          form.resetFields();
        }}>
          <Form.Item name="name" label="Tên địa điểm" rules={[{required: true, message: 'Vui lòng nhập tên'}]}>
            <Input placeholder="Vd: Phú Quốc" />
          </Form.Item>
          
          <Form.Item name="type" label="Loại hình" rules={[{required: true}]}>
            <Select placeholder="Chọn loại hình">
              <Select.Option value="Beach">Biển</Select.Option>
              <Select.Option value="Mountain">Núi</Select.Option>
              <Select.Option value="City">Thành phố</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item name="desc" label="Mô tả" rules={[{required: true}]}>
            <Input.TextArea placeholder="Vd: Đảo ngọc thiên đường với bãi biển tuyệt đẹp" rows={2} />
          </Form.Item>
          
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="rating" label="Đánh giá" initialValue={5} rules={[{required: true}]}>
                <InputNumber min={0} max={5} style={{width:'100%'}} step={0.1} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="visitTime" label="Thời gian tham quan (giờ)" rules={[{required: true}]}>
                <InputNumber min={0.5} max={24} style={{width:'100%'}} step={0.5} placeholder="2" />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item name="image" label="URL Hình ảnh">
            <Input placeholder="https://..." />
          </Form.Item>
          
          <Divider>Chi phí (VNĐ x 1000)</Divider>
          <Row gutter={10}>
            <Col span={8}>
              <Form.Item name="foodCost" label="Ăn uống" rules={[{required: true}]}>
                <InputNumber min={0} style={{width:'100%'}} placeholder="600" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="stayCost" label="Lưu trú" rules={[{required: true}]}>
                <InputNumber min={0} style={{width:'100%'}} placeholder="1500" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="travelCost" label="Di chuyển" rules={[{required: true}]}>
                <InputNumber min={0} style={{width:'100%'}} placeholder="800" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Modal chỉnh sửa thời gian */}
      <Modal
        title="Chỉnh sửa thời gian"
        visible={timeModalOpen}
        onCancel={() => {
          setTimeModalOpen(false);
          setEditingTripId(null);
          timeForm.resetFields();
        }}
        onOk={() => timeForm.submit()}
        width={400}
      >
        <Form
          form={timeForm}
          layout="vertical"
          onFinish={(values) => {
            if (editingTripId) {
              try {
                const startTime = values.startTime?.format ? values.startTime.format('HH:mm') : values.startTime || '08:00';
                const endTime = values.endTime?.format ? values.endTime.format('HH:mm') : values.endTime || '10:00';

                setMyTrip(myTrip.map(item =>
                  item.id === editingTripId
                    ? {
                        ...item,
                        startTime,
                        endTime,
                        notes: values.notes || ''
                      }
                    : item
                ));
                message.success('Đã cập nhật thời gian!');
              } catch (error) {
                console.error('Error updating time:', error);
                message.error('Có lỗi khi cập nhật thời gian!');
              }
            }
            setTimeModalOpen(false);
            setEditingTripId(null);
            timeForm.resetFields();
          }}
        >
          <Form.Item
            name="startTime"
            label="Thời gian bắt đầu"
            rules={[{required: true, message: 'Vui lòng chọn thời gian bắt đầu'}]}
          >
            <TimePicker
              format="HH:mm"
              style={{width: '100%'}}
              placeholder="Chọn giờ bắt đầu"
            />
          </Form.Item>

          <Form.Item
            name="endTime"
            label="Thời gian kết thúc"
            rules={[{required: true, message: 'Vui lòng chọn thời gian kết thúc'}]}
          >
            <TimePicker
              format="HH:mm"
              style={{width: '100%'}}
              placeholder="Chọn giờ kết thúc"
            />
          </Form.Item>

          <Form.Item name="notes" label="Ghi chú">
            <Input.TextArea
              placeholder="Ghi chú cho ngày này..."
              rows={3}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default TravelPlanner;
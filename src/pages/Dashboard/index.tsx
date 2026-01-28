import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Progress,
  Space,
  Tabs,
  Badge,
  Empty,
} from 'antd';
import {
  ShoppingCartOutlined,
  DollarOutlined,
  FileTextOutlined,
  CreditCardOutlined,
} from '@ant-design/icons';
import { Order } from '@/models/DonHang/types';
import { Product } from '@/models/SanPham/types';
import styles from './style.less';

const ORDERS_STORAGE_KEY = 'orders_data';
const PRODUCTS_STORAGE_KEY = 'products_data';

interface DashboardStats {
  totalProducts: number;
  inventoryValue: number;
  totalOrders: number;
  completedRevenue: number;
  ordersByStatus: {
    [key: string]: number;
  };
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    inventoryValue: 0,
    totalOrders: 0,
    completedRevenue: 0,
    ordersByStatus: {
      'Chờ xử lý': 0,
      'Đang giao': 0,
      'Hoàn thành': 0,
      'Đã hủy': 0,
    },
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Load data from localStorage
  useEffect(() => {
    const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (savedOrders) {
      try {
        const parsedOrders = JSON.parse(savedOrders);
        setOrders(parsedOrders);
      } catch (e) {
        setOrders([]);
      }
    }

    const savedProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (savedProducts) {
      try {
        const parsedProducts = JSON.parse(savedProducts);
        setProducts(parsedProducts);
      } catch (e) {
        setProducts([]);
      }
    }
  }, []);

  // Calculate statistics
  useEffect(() => {
    // Calculate inventory value
    const inventoryValue = products.reduce(
      (sum, p) => sum + p.price * p.quantity,
      0
    );

    // Calculate completed revenue
    const completedRevenue = orders
      .filter((o) => o.status === 'Hoàn thành')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    // Count orders by status
    const ordersByStatus = {
      'Chờ xử lý': orders.filter((o) => o.status === 'Chờ xử lý').length,
      'Đang giao': orders.filter((o) => o.status === 'Đang giao').length,
      'Hoàn thành': orders.filter((o) => o.status === 'Hoàn thành').length,
      'Đã hủy': orders.filter((o) => o.status === 'Đã hủy').length,
    };

    setStats({
      totalProducts: products.length,
      inventoryValue,
      totalOrders: orders.length,
      completedRevenue,
      ordersByStatus,
    });
  }, [products, orders]);

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  const statusColors = {
    'Chờ xử lý': 'orange',
    'Đang giao': 'blue',
    'Hoàn thành': 'green',
    'Đã hủy': 'red',
  };

  return (
    <div className={styles.dashboard}>
      <Card title="Bảng điều khiển">
        {/* Main Statistics */}
        <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Tổng số sản phẩm"
                value={stats.totalProducts}
                prefix={<ShoppingCartOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Giá trị tồn kho"
                value={stats.inventoryValue}
                prefix={<DollarOutlined />}
                formatter={(value) => formatCurrency(value as number)}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Tổng số đơn hàng"
                value={stats.totalOrders}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Doanh thu (Hoàn thành)"
                value={stats.completedRevenue}
                prefix={<CreditCardOutlined />}
                formatter={(value) => formatCurrency(value as number)}
                valueStyle={{ color: '#13c2c2' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Order Status Distribution */}
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card title="Trạng thái đơn hàng">
              {Object.keys(stats.ordersByStatus).length > 0 ? (
                <Space direction="vertical" style={{ width: '100%' }} size="large">
                  {Object.entries(stats.ordersByStatus).map(([status, count]) => {
                    const total = stats.totalOrders || 1;
                    const percentage = (count / total) * 100;
                    return (
                      <div key={status}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 8,
                          }}
                        >
                          <Badge
                            color={
                              statusColors[status as keyof typeof statusColors]
                            }
                            text={`${status}: ${count} đơn`}
                          />
                          <span>{Math.round(percentage)}%</span>
                        </div>
                        <Progress
                          percent={Math.round(percentage)}
                          strokeColor={
                            statusColors[status as keyof typeof statusColors]
                          }
                          size="small"
                          status={
                            status === 'Đã hủy'
                              ? 'exception'
                              : status === 'Hoàn thành'
                              ? 'success'
                              : 'active'
                          }
                        />
                      </div>
                    );
                  })}
                </Space>
              ) : (
                <Empty description="Chưa có đơn hàng" />
              )}
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="Thống kê chi tiết">
              <Tabs defaultActiveKey="1">
                <Tabs.TabPane tab="Sản phẩm" key="1">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                      <strong>Tổng số sản phẩm:</strong> {stats.totalProducts}
                    </div>
                    <div>
                      <strong>Giá trị tồn kho:</strong>{' '}
                      {formatCurrency(stats.inventoryValue)}
                    </div>
                    <div>
                      <strong>Số sản phẩm còn hàng:</strong>{' '}
                      {products.filter((p) => p.quantity > 0).length}
                    </div>
                    <div>
                      <strong>Số sản phẩm hết hàng:</strong>{' '}
                      {products.filter((p) => p.quantity === 0).length}
                    </div>
                  </Space>
                </Tabs.TabPane>
                <Tabs.TabPane tab="Đơn hàng" key="2">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                      <strong>Tổng số đơn hàng:</strong> {stats.totalOrders}
                    </div>
                    <div>
                      <strong>Doanh thu hoàn thành:</strong>{' '}
                      {formatCurrency(stats.completedRevenue)}
                    </div>
                    <div>
                      <strong>Số đơn chờ xử lý:</strong>{' '}
                      {stats.ordersByStatus['Chờ xử lý']}
                    </div>
                    <div>
                      <strong>Số đơn đang giao:</strong>{' '}
                      {stats.ordersByStatus['Đang giao']}
                    </div>
                    <div>
                      <strong>Số đơn hoàn thành:</strong>{' '}
                      {stats.ordersByStatus['Hoàn thành']}
                    </div>
                    <div>
                      <strong>Số đơn đã hủy:</strong>{' '}
                      {stats.ordersByStatus['Đã hủy']}
                    </div>
                  </Space>
                </Tabs.TabPane>
              </Tabs>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default Dashboard;

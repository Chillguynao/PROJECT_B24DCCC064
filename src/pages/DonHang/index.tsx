import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Popconfirm,
  message,
  Card,
  Tag,
  Modal,
  Form,
  InputNumber,
  Select,
  DatePicker,
  Drawer,
  Divider,
  Empty,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import { type Dayjs } from 'dayjs';
import { Order, OrderStatus, OrderProduct, INITIAL_ORDERS } from '@/models/DonHang/types';
import { Product } from '@/models/SanPham/types';
import styles from './style.less';

const STORAGE_KEY = 'orders_data';
const PRODUCTS_STORAGE_KEY = 'products_data';

const DonHang: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus[]>([]);
  const [dateRange, setDateRange] = useState<any>(null);
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [form] = Form.useForm();
  const [currentPage, setCurrentPage] = useState(1);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedOrders = localStorage.getItem(STORAGE_KEY);
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (e) {
        setOrders(INITIAL_ORDERS);
      }
    } else {
      setOrders(INITIAL_ORDERS);
    }

    const savedProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) {
        setProducts([]);
      }
    }
  }, []);

  // Save to localStorage whenever orders change
  useEffect(() => {
    if (orders.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    }
  }, [orders]);

  // Filter and sort orders
  const filteredAndSortedOrders = useMemo(() => {
    let filtered = orders.filter((order) => {
      const matchesSearch =
        order.customerName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        order.id.toLowerCase().includes(searchKeyword.toLowerCase());
      const matchesStatus =
        selectedStatus.length === 0 || selectedStatus.includes(order.status);
      let matchesDate = true;
      if (dateRange && dateRange[0] && dateRange[1]) {
        const orderDateStr = order.createdAt;
        const orderDate = new Date(orderDateStr);
        const startDate = new Date(dateRange[0].format('YYYY-MM-DD'));
        const endDate = new Date(dateRange[1].format('YYYY-MM-DD'));
        matchesDate = orderDate >= startDate && orderDate <= endDate;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });

    // Apply sorting
    if (sortBy) {
      filtered.sort((a, b) => {
        let compareValue = 0;
        switch (sortBy) {
          case 'date':
            compareValue = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            break;
          case 'total':
            compareValue = a.totalAmount - b.totalAmount;
            break;
          default:
            compareValue = 0;
        }
        return sortOrder === 'asc' ? compareValue : -compareValue;
      });
    } else {
      // Default sort by date (newest first)
      filtered.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return filtered;
  }, [orders, searchKeyword, selectedStatus, dateRange, sortBy, sortOrder]);

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  // Get status color
  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Chờ xử lý':
        return 'orange';
      case 'Đang giao':
        return 'blue';
      case 'Hoàn thành':
        return 'green';
      case 'Đã hủy':
        return 'red';
      default:
        return 'default';
    }
  };

  // Handle create order
  const handleCreateOrder = async (values: any) => {
    try {
      if (!values.products || values.products.length === 0) {
        message.error('Vui lòng chọn ít nhất một sản phẩm');
        return;
      }

      // Validate quantities
      const invalidProduct = values.products.find((p: any) => {
        const productData = products.find((prod) => prod.id === p.productId);
        return p.quantity > (productData?.quantity || 0);
      });

      if (invalidProduct) {
        message.error(
          `Số lượng đặt vượt quá tồn kho của sản phẩm "${invalidProduct.productName}"`
        );
        return;
      }

      // Validate phone
      const phoneRegex = /^0\d{9,10}$/;
      if (!phoneRegex.test(values.phone)) {
        message.error('Số điện thoại phải đúng định dạng (10-11 số, bắt đầu bằng 0)');
        return;
      }

      // Calculate total
      const totalAmount = values.products.reduce((sum: number, p: any) => {
        const productData = products.find((prod) => prod.id === p.productId);
        return sum + (productData?.price || 0) * p.quantity;
      }, 0);

      // Create new order
      const newOrderId = `DH${String(orders.length + 1).padStart(3, '0')}`;
      const newOrder: Order = {
        id: newOrderId,
        customerName: values.customerName,
        phone: values.phone,
        address: values.address,
        products: values.products,
        totalAmount,
        status: 'Chờ xử lý',
        createdAt: new Date().toISOString().split('T')[0],
      };

      // Subtract quantities from products
      const updatedProducts = products.map((p) => {
        const orderProduct = values.products.find(
          (op: any) => op.productId === p.id
        );
        if (orderProduct) {
          return { ...p, quantity: p.quantity - orderProduct.quantity };
        }
        return p;
      });

      setProducts(updatedProducts);
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(updatedProducts));
      setOrders([...orders, newOrder]);
      setIsCreateModalVisible(false);
      form.resetFields();
      message.success('Tạo đơn hàng thành công!');
    } catch (error) {
      message.error('Có lỗi xảy ra!');
    }
  };

  // Handle update order status
  const handleUpdateStatus = (orderId: string, newStatus: OrderStatus) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    let updatedProducts = [...products];

    if (newStatus === 'Hoàn thành' && order.status !== 'Hoàn thành') {
      // Subtract from inventory when completed
      updatedProducts = products.map((p) => {
        const orderProduct = order.products.find(
          (op) => op.productId === p.id
        );
        if (orderProduct) {
          return { ...p, quantity: Math.max(0, p.quantity - orderProduct.quantity) };
        }
        return p;
      });
    } else if (newStatus === 'Đã hủy' && order.status !== 'Đã hủy') {
      // Return to inventory when cancelled
      updatedProducts = products.map((p) => {
        const orderProduct = order.products.find(
          (op) => op.productId === p.id
        );
        if (orderProduct) {
          return { ...p, quantity: p.quantity + orderProduct.quantity };
        }
        return p;
      });
    }

    const updatedOrders = orders.map((o) =>
      o.id === orderId ? { ...o, status: newStatus } : o
    );

    setOrders(updatedOrders);
    setProducts(updatedProducts);
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(updatedProducts));
    message.success('Cập nhật trạng thái đơn hàng thành công!');
  };

  // Handle delete order
  const handleDeleteOrder = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    // Return quantities to inventory if order was not completed
    if (order.status !== 'Đã hủy') {
      const updatedProducts = products.map((p) => {
        const orderProduct = order.products.find(
          (op) => op.productId === p.id
        );
        if (orderProduct) {
          return { ...p, quantity: p.quantity + orderProduct.quantity };
        }
        return p;
      });
      setProducts(updatedProducts);
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(updatedProducts));
    }

    const updatedOrders = orders.filter((o) => o.id !== orderId);
    setOrders(updatedOrders);
    message.success('Xóa đơn hàng thành công!');
  };

  // Show order details
  const handleShowDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailDrawerVisible(true);
  };

  const columns = [
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
      key: 'id',
      width: 100,
    },
    {
      title: 'Tên khách hàng',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    {
      title: 'Số sản phẩm',
      key: 'productCount',
      width: 100,
      render: (_: any, record: Order) =>
        record.products.reduce((sum, p) => sum + p.quantity, 0),
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 150,
      render: (value: number) => <span>{formatCurrency(value)}</span>,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 150,
      render: (_: any, record: Order) => (
        <Select
          value={record.status}
          onChange={(value) => handleUpdateStatus(record.id, value)}
          options={[
            { label: 'Chờ xử lý', value: 'Chờ xử lý' },
            { label: 'Đang giao', value: 'Đang giao' },
            { label: 'Hoàn thành', value: 'Hoàn thành' },
            { label: 'Đã hủy', value: 'Đã hủy' },
          ]}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 150,
      render: (_: any, record: Order) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleShowDetails(record)}
          >
            Chi tiết
          </Button>
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa đơn hàng này không?"
            onConfirm={() => handleDeleteOrder(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button type="primary" danger size="small" icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Card
        title="Quản lý đơn hàng"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              form.resetFields();
              setIsCreateModalVisible(true);
            }}
          >
            Tạo đơn hàng
          </Button>
        }
      >
        {/* Search Section */}
        <Space direction="vertical" style={{ width: '100%', marginBottom: 24 }}>
          <Input.Search
            placeholder="Tìm kiếm theo tên khách hàng hoặc mã đơn hàng..."
            allowClear
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: 400 }}
            size="large"
          />

          {/* Filter Section */}
          <Card
            type="inner"
            title={
              <Space>
                <FilterOutlined />
                Bộ lọc
              </Space>
            }
            size="small"
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div>
                <label style={{ marginRight: 16, fontWeight: 500 }}>
                  Trạng thái:
                </label>
                <Select
                  mode="multiple"
                  placeholder="Chọn trạng thái"
                  value={selectedStatus}
                  onChange={(value) => {
                    setSelectedStatus(value);
                    setCurrentPage(1);
                  }}
                  options={[
                    { label: 'Chờ xử lý', value: 'Chờ xử lý' },
                    { label: 'Đang giao', value: 'Đang giao' },
                    { label: 'Hoàn thành', value: 'Hoàn thành' },
                    { label: 'Đã hủy', value: 'Đã hủy' },
                  ]}
                  style={{ width: 300 }}
                />
              </div>

              <div>
                <label style={{ marginRight: 16, fontWeight: 500 }}>
                  Khoảng ngày:
                </label>
                <DatePicker.RangePicker
                  value={dateRange}
                  onChange={(dates) => {
                    setDateRange(dates as [Dayjs | null, Dayjs | null] | null);
                    setCurrentPage(1);
                  }}
                  format="YYYY-MM-DD"
                />
              </div>

              {/* Sort Section */}
              <div>
                <label style={{ marginRight: 16, fontWeight: 500 }}>
                  Sắp xếp:
                </label>
                <Space>
                  <Select
                    placeholder="Chọn trường sắp xếp"
                    value={sortBy}
                    onChange={setSortBy}
                    options={[
                      { label: 'Ngày tạo', value: 'date' },
                      { label: 'Tổng tiền', value: 'total' },
                    ]}
                    style={{ width: 200 }}
                    allowClear
                  />
                  {sortBy && (
                    <Select
                      value={sortOrder}
                      onChange={setSortOrder}
                      options={[
                        {
                          label: sortBy === 'date' ? 'Mới-Cũ' : 'Thấp-Cao',
                          value: 'desc',
                        },
                        {
                          label: sortBy === 'date' ? 'Cũ-Mới' : 'Cao-Thấp',
                          value: 'asc',
                        },
                      ]}
                      style={{ width: 150 }}
                    />
                  )}
                </Space>
              </div>
            </Space>
          </Card>
        </Space>

        {/* Results Info */}
        <div style={{ marginBottom: 16 }}>
          <strong>Kết quả tìm kiếm: {filteredAndSortedOrders.length} đơn hàng</strong>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={filteredAndSortedOrders}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showTotal: (total) => `Tổng ${total} đơn hàng`,
            showQuickJumper: true,
            current: currentPage,
            onChange: setCurrentPage,
          }}
          bordered
          scroll={{ x: 1400 }}
        />
      </Card>

      {/* Create Order Modal */}
      <Modal
        title="Tạo đơn hàng mới"
        visible={isCreateModalVisible}
        onOk={form.submit}
        onCancel={() => {
          setIsCreateModalVisible(false);
          form.resetFields();
        }}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateOrder}
          autoComplete="off"
        >
          {/* Product Selection */}
          <Form.Item
            label="Chọn sản phẩm"
            name="products"
            rules={[
              { required: true, message: 'Vui lòng chọn ít nhất một sản phẩm' },
            ]}
          >
            <Select
              mode="multiple"
              placeholder="Chọn sản phẩm"
              optionLabelProp="label"
              onChange={(values: any[]) => {
                const currentProducts = form.getFieldValue('products') || [];
                const newProducts = values.map((productId: number) => {
                  const existing = currentProducts.find(
                    (p: any) => p.productId === productId
                  );
                  const productData = products.find((p) => p.id === productId);
                  return {
                    productId,
                    productName: productData?.name || '',
                    quantity: existing?.quantity || 1,
                    price: productData?.price || 0,
                  };
                });
                form.setFieldsValue({ products: newProducts });
              }}
              options={products.map((p) => ({
                label: `${p.name} - ${formatCurrency(p.price)} (Tồn: ${p.quantity})`,
                value: p.id,
              }))}
            />
          </Form.Item>

          {/* Product Quantities */}
          {form.getFieldValue('products')?.map((product: OrderProduct, index: number) => (
            <div key={product.productId}>
              <label style={{ fontWeight: 500 }}>
                {product.productName} (Tồn kho: {products.find((p) => p.id === product.productId)?.quantity || 0})
              </label>
              <Form.Item
                name={['products', index, 'quantity']}
                rules={[
                  { required: true, message: 'Vui lòng nhập số lượng' },
                  {
                    validator: (_, value) => {
                      const maxQuantity = products.find(
                        (p) => p.id === product.productId
                      )?.quantity || 0;
                      if (value > maxQuantity) {
                        return Promise.reject(
                          new Error(
                            `Số lượng không được vượt quá ${maxQuantity}`
                          )
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber
                  min={1}
                  placeholder="Nhập số lượng"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </div>
          ))}

          <Divider />

          {/* Customer Info */}
          <Form.Item
            label="Tên khách hàng"
            name="customerName"
            rules={[
              { required: true, message: 'Vui lòng nhập tên khách hàng' },
            ]}
          >
            <Input placeholder="Nhập tên khách hàng" />
          </Form.Item>

          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[
              { required: true, message: 'Vui lòng nhập số điện thoại' },
              {
                pattern: /^0\d{9,10}$/,
                message: 'Số điện thoại phải đúng định dạng (10-11 số)',
              },
            ]}
          >
            <Input placeholder="Nhập số điện thoại (0xxx...)" />
          </Form.Item>

          <Form.Item
            label="Địa chỉ"
            name="address"
            rules={[
              { required: true, message: 'Vui lòng nhập địa chỉ' },
            ]}
          >
            <Input.TextArea rows={3} placeholder="Nhập địa chỉ giao hàng" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Order Details Drawer */}
      <Drawer
        title={`Chi tiết đơn hàng ${selectedOrder?.id}`}
        onClose={() => setIsDetailDrawerVisible(false)}
        visible={isDetailDrawerVisible}
        width={500}
      >
        {selectedOrder ? (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div>
              <p><strong>Mã đơn hàng:</strong> {selectedOrder.id}</p>
              <p><strong>Tên khách hàng:</strong> {selectedOrder.customerName}</p>
              <p><strong>Số điện thoại:</strong> {selectedOrder.phone}</p>
              <p><strong>Địa chỉ:</strong> {selectedOrder.address}</p>
              <p><strong>Ngày tạo:</strong> {selectedOrder.createdAt}</p>
              <p>
                <strong>Trạng thái:</strong>{' '}
                <Tag color={getStatusColor(selectedOrder.status)}>
                  {selectedOrder.status}
                </Tag>
              </p>
            </div>

            <Divider />

            <div>
              <strong>Danh sách sản phẩm:</strong>
              {selectedOrder.products && selectedOrder.products.length > 0 ? (
                <table style={{ width: '100%', marginTop: 10, borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <th style={{ padding: '8px', textAlign: 'left' }}>Sản phẩm</th>
                      <th style={{ padding: '8px', textAlign: 'center' }}>SL</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>Giá</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.products.map((product) => (
                      <tr key={product.productId} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '8px' }}>{product.productName}</td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          {product.quantity}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          {formatCurrency(product.price)}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          {formatCurrency(product.price * product.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <Empty description="Không có sản phẩm" />
              )}
            </div>

            <Divider />

            <div style={{ textAlign: 'right' }}>
              <h3>
                Tổng tiền:{' '}
                <span style={{ color: '#1890ff' }}>
                  {formatCurrency(selectedOrder.totalAmount)}
                </span>
              </h3>
            </div>
          </Space>
        ) : null}
      </Drawer>
    </div>
  );
};

export default DonHang;

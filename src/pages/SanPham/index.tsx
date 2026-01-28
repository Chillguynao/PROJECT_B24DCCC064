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
  Slider,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import { Product, getProductStatus, INITIAL_PRODUCTS } from '@/models/SanPham/types';
import styles from './style.less';

const STORAGE_KEY = 'products_data';
const CATEGORIES = ['Laptop', 'Điện thoại', 'Máy tính bảng', 'Phụ kiện'];

const SanPham: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 35000000]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form] = Form.useForm();
  const [currentPage, setCurrentPage] = useState(1);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedProducts = localStorage.getItem(STORAGE_KEY);
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) {
        setProducts(INITIAL_PRODUCTS);
      }
    } else {
      setProducts(INITIAL_PRODUCTS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
    }
  }, []);

  // Save to localStorage whenever products change
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    }
  }, [products]);

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchKeyword.toLowerCase());
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(product.category);
      const matchesPrice =
        product.price >= priceRange[0] && product.price <= priceRange[1];
      const status = getProductStatus(product.quantity);
      const matchesStatus =
        selectedStatus.length === 0 || selectedStatus.includes(status);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesStatus
      );
    });

    // Apply sorting
    if (sortBy) {
      filtered.sort((a, b) => {
        let compareValue = 0;
        switch (sortBy) {
          case 'name':
            compareValue = a.name.localeCompare(b.name, 'vi');
            break;
          case 'price':
            compareValue = a.price - b.price;
            break;
          case 'quantity':
            compareValue = a.quantity - b.quantity;
            break;
          default:
            compareValue = 0;
        }
        return sortOrder === 'asc' ? compareValue : -compareValue;
      });
    }

    return filtered;
  }, [products, searchKeyword, selectedCategories, priceRange, selectedStatus, sortBy, sortOrder]);

  // Handle add/edit product
  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      form.setFieldsValue(product);
    } else {
      setEditingProduct(null);
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleSubmitForm = async (values: any) => {
    try {
      if (editingProduct) {
        // Update product
        const updatedProducts = products.map((p) =>
          p.id === editingProduct.id ? { ...values, id: p.id } : p
        );
        setProducts(updatedProducts);
        message.success('Cập nhật sản phẩm thành công!');
      } else {
        // Add new product
        const newId = Math.max(...products.map((p) => p.id), 0) + 1;
        const newProduct: Product = { ...values, id: newId };
        setProducts([...products, newProduct]);
        message.success('Thêm sản phẩm thành công!');
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingProduct(null);
    } catch (error) {
      message.error('Có lỗi xảy ra!');
    }
  };

  // Handle delete product
  const handleDeleteProduct = (id: number) => {
    const updatedProducts = products.filter((product) => product.id !== id);
    setProducts(updatedProducts);
    message.success('Xóa sản phẩm thành công!');
  };

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  // Get status color
  const getStatusColor = (quantity: number) => {
    const status = getProductStatus(quantity);
    switch (status) {
      case 'Còn hàng':
        return 'green';
      case 'Sắp hết':
        return 'orange';
      case 'Hết hàng':
        return 'red';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      title: 'STT',
      width: 60,
      render: (_: any, __: any, index: number) => {
        return (currentPage - 1) * 5 + index + 1;
      },
    },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
    },
    {
      title: 'Danh mục',
      dataIndex: 'category',
      key: 'category',
      width: 150,
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      width: 150,
      render: (price: number) => (
        <span className={styles.price}>{formatCurrency(price)}</span>
      ),
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 120,
      render: (_: any, record: Product) => (
        <Tag color={getStatusColor(record.quantity)}>
          {getProductStatus(record.quantity)}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 120,
      render: (_: any, record: Product) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleOpenModal(record)}
          >
            Sửa
          </Button>
          <Popconfirm
            title={`Bạn có chắc chắn muốn xóa sản phẩm "${record.name}" không?`}
            onConfirm={() => handleDeleteProduct(record.id)}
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

  const maxPrice = Math.max(...products.map((p) => p.price), 35000000);

  return (
    <div className={styles.container}>
      <Card
        title="Quản lý sản phẩm"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => handleOpenModal()}
          >
            Thêm sản phẩm
          </Button>
        }
      >
        {/* Search Section */}
        <Space direction="vertical" style={{ width: '100%', marginBottom: 24 }}>
          <Input.Search
            placeholder="Tìm kiếm theo tên sản phẩm..."
            allowClear
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: 300 }}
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
                  Danh mục:
                </label>
                <Select
                  mode="multiple"
                  placeholder="Chọn danh mục"
                  value={selectedCategories}
                  onChange={setSelectedCategories}
                  options={CATEGORIES.map((cat) => ({
                    label: cat,
                    value: cat,
                  }))}
                  style={{ width: 300 }}
                />
              </div>

              <div>
                <label style={{ marginRight: 16, fontWeight: 500 }}>
                  Khoảng giá: {formatCurrency(priceRange[0])} -{' '}
                  {formatCurrency(priceRange[1])}
                </label>
                <Slider
                  range
                  min={0}
                  max={maxPrice}
                  step={1000000}
                  value={priceRange}
                  onChange={(value) => {
                    setPriceRange(value as [number, number]);
                    setCurrentPage(1);
                  }}
                  style={{ width: 400 }}
                />
              </div>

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
                    { label: 'Còn hàng', value: 'Còn hàng' },
                    { label: 'Sắp hết', value: 'Sắp hết' },
                    { label: 'Hết hàng', value: 'Hết hàng' },
                  ]}
                  style={{ width: 300 }}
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
                      { label: 'Tên (A-Z)', value: 'name' },
                      { label: 'Giá', value: 'price' },
                      { label: 'Số lượng', value: 'quantity' },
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
                          label:
                            sortBy === 'name'
                              ? 'A-Z'
                              : sortBy === 'price'
                              ? 'Thấp-Cao'
                              : 'Ít-Nhiều',
                          value: 'asc',
                        },
                        {
                          label:
                            sortBy === 'name'
                              ? 'Z-A'
                              : sortBy === 'price'
                              ? 'Cao-Thấp'
                              : 'Nhiều-Ít',
                          value: 'desc',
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
          <strong>Kết quả tìm kiếm: {filteredAndSortedProducts.length} sản phẩm</strong>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={filteredAndSortedProducts}
          rowKey="id"
          pagination={{
            pageSize: 5,
            showTotal: (total) => `Tổng ${total} sản phẩm`,
            showQuickJumper: true,
            showSizeChanger: false,
            current: currentPage,
            onChange: setCurrentPage,
          }}
          bordered
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Modal for Add/Edit Product */}
      <Modal
        title={editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        visible={isModalVisible}
        onOk={form.submit}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingProduct(null);
          form.resetFields();
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmitForm}
          autoComplete="off"
        >
          <Form.Item
            label="Tên sản phẩm"
            name="name"
            rules={[
              { required: true, message: 'Vui lòng nhập tên sản phẩm' },
            ]}
          >
            <Input placeholder="Nhập tên sản phẩm" />
          </Form.Item>

          <Form.Item
            label="Danh mục"
            name="category"
            rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}
          >
            <Select
              placeholder="Chọn danh mục"
              options={CATEGORIES.map((cat) => ({
                label: cat,
                value: cat,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="Giá (VND)"
            name="price"
            rules={[
              { required: true, message: 'Vui lòng nhập giá' },
              {
                type: 'number',
                min: 0,
                message: 'Giá phải lớn hơn hoặc bằng 0',
              },
            ]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="Nhập giá" />
          </Form.Item>

          <Form.Item
            label="Số lượng"
            name="quantity"
            rules={[
              { required: true, message: 'Vui lòng nhập số lượng' },
              {
                type: 'number',
                min: 0,
                message: 'Số lượng phải lớn hơn hoặc bằng 0',
              },
            ]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="Nhập số lượng" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SanPham;

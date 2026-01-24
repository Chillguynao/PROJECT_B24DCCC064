import React from 'react';
import { Modal, Form, Input, InputNumber, message } from 'antd';
import { Product } from '@/models/SanPham/sanpham';

interface ProductFormProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (values: Omit<Product, 'id'>) => void;
  loading?: boolean;
}

const ProductForm: React.FC<ProductFormProps> = ({
  visible,
  onCancel,
  onSubmit,
  loading = false,
}) => {
  const [form] = Form.useForm();

  const handleSubmit = async (values: any) => {
    try {
      await form.validateFields();
      onSubmit({
        name: values.name,
        price: values.price,
        quantity: values.quantity,
      });
      form.resetFields();
    } catch (error) {
      console.error('Form validation failed:', error);
    }
  };

  return (
    <Modal
      title="Thêm sản phẩm mới"
      visible={visible}
      onCancel={onCancel}
      okText="Thêm"
      cancelText="Hủy"
      onOk={() => form.submit()}
      confirmLoading={loading}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          label="Tên sản phẩm"
          name="name"
          rules={[
            { required: true, message: 'Vui lòng nhập tên sản phẩm' },
            { min: 3, message: 'Tên sản phẩm phải có ít nhất 3 ký tự' },
          ]}
        >
          <Input placeholder="Nhập tên sản phẩm" />
        </Form.Item>

        <Form.Item
          label="Giá"
          name="price"
          rules={[
            { required: true, message: 'Vui lòng nhập giá' },
            {
              type: 'number',
              min: 1,
              message: 'Giá phải là số dương',
            },
          ]}
        >
          <InputNumber
            placeholder="Nhập giá"
            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => {
              const num = parseInt(value?.replace(/,/g, '') || '0', 10);
              return isNaN(num) ? 0 : num;
            }}
            style={{ width: '100%' }}
          />
        </Form.Item>

        <Form.Item
          label="Số lượng"
          name="quantity"
          rules={[
            { required: true, message: 'Vui lòng nhập số lượng' },
            {
              type: 'number',
              min: 1,
              message: 'Số lượng phải là số nguyên dương',
            },
          ]}
        >
          <InputNumber
            placeholder="Nhập số lượng"
            style={{ width: '100%' }}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ProductForm;

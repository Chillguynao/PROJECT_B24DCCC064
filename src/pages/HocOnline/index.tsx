import React, { useEffect, useState } from 'react';
import { 
  Button, Table, Tag, Space, Modal, Form, Input, 
  Select, InputNumber, Row, Col, message, Popconfirm, Divider 
} from 'antd';
import { 
  PlusOutlined, SearchOutlined, EditOutlined, 
  DeleteOutlined, ExclamationCircleOutlined 
} from '@ant-design/icons';
import './index.less';


interface Course {
  id: number;
  courseName: string;
  teacherName: string;
  studentCount: number;
  status: 'Đang mở' | 'Đã kết thúc' | 'Tạm dừng';
  description: string; 
}

const HocOnline: React.FC = () => {
  
  const [courses, setCourses] = useState<Course[]>([
    { id: 1, courseName: 'Lập trình React cơ bản', teacherName: 'Nguyễn Văn A', studentCount: 20, status: 'Đang mở', description: '<p>Khóa học nền tảng</p>' },
    { id: 2, courseName: 'An toàn thông tin', teacherName: 'Trần Thị B', studentCount: 0, status: 'Tạm dừng', description: '<b>Học về bảo mật</b>' },
  ]);

  
  const [searchText, setSearchText] = useState('');
  const [filterTeacher, setFilterTeacher] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [form] = Form.useForm();

  
  const teachers = ['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C', 'Phạm Thị D'];

  
  
  const filteredCourses = courses.filter(c => {
    const matchName = c.courseName.toLowerCase().includes(searchText.toLowerCase());
    const matchTeacher = filterTeacher ? c.teacherName === filterTeacher : true;
    const matchStatus = filterStatus ? c.status === filterStatus : true;
    return matchName && matchTeacher && matchStatus;
  });

  
  const handleSave = (values: any) => {
    
    const isDuplicate = courses.some(c => 
      c.courseName.toLowerCase() === values.courseName.toLowerCase() && c.id !== editingCourse?.id
    );

    if (isDuplicate) {
      return message.error('Tên khóa học đã tồn tại, vui lòng chọn tên khác!');
    }

    if (editingCourse) {
      
      setCourses(courses.map(c => c.id === editingCourse.id ? { ...c, ...values } : c));
      message.success('Cập nhật khóa học thành công');
    } else {
      
      const newCourse: Course = {
        ...values,
        id: Date.now(), 
      };
      setCourses([...courses, newCourse]);
      message.success('Thêm khóa học mới thành công');
    }
    setIsModalOpen(false);
    form.resetFields();
  };

  
  const handleDelete = (record: Course) => {
    if (record.studentCount > 0) {
      return Modal.error({
        title: 'Không thể xóa!',
        content: `Khóa học "${record.courseName}" hiện đang có ${record.studentCount} học viên. Bạn chỉ có thể xóa khóa học chưa có học viên nào.`,
      });
    }
    setCourses(courses.filter(c => c.id !== record.id));
    message.success('Đã xóa khóa học thành công');
  };

  
  const columns = [
    { title: 'ID', dataIndex: 'id', width: 80 },
    { title: 'Tên khóa học', dataIndex: 'courseName', key: 'courseName', sorter: (a: any, b: any) => a.courseName.localeCompare(b.courseName) },
    { title: 'Giảng viên', dataIndex: 'teacherName' },
    { 
      title: 'Số học viên', 
      dataIndex: 'studentCount', 
      sorter: (a: any, b: any) => a.studentCount - b.studentCount,
      render: (count: number) => <b>{count}</b>
    },
    { 
      title: 'Trạng thái', 
      dataIndex: 'status',
      render: (status: string) => {
        let color = status === 'Đang mở' ? 'green' : status === 'Tạm dừng' ? 'orange' : 'red';
        return <Tag color={color} className="status-tag">{status}</Tag>;
      }
    },
    {
      title: 'Thao tác',
      render: (_: any, record: Course) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => {
            setEditingCourse(record);
            setIsModalOpen(true);
            form.setFieldsValue(record);
          }} />
          <Popconfirm 
            title="Bạn có chắc chắn muốn xóa khóa học này?" 
            onConfirm={() => handleDelete(record)}
            okText="Có" cancelText="Không"
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="hoc-online-container">
      
      <div className="header-section">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={6}>
            <Input 
              placeholder="Tìm theo tên khóa học..." 
              prefix={<SearchOutlined />} 
              onChange={(e) => setSearchText(e.target.value)}
            />
          </Col>
          <Col xs={24} md={5}>
            <Select placeholder="Lọc giảng viên" style={{ width: '100%' }} allowClear onChange={setFilterTeacher}>
              {teachers.map(t => <Select.Option key={t} value={t}>{t}</Select.Option>)}
            </Select>
          </Col>
          <Col xs={24} md={5}>
            <Select placeholder="Trạng thái" style={{ width: '100%' }} allowClear onChange={setFilterStatus}>
              <Select.Option value="Đang mở">Đang mở</Select.Option>
              <Select.Option value="Đã kết thúc">Đã kết thúc</Select.Option>
              <Select.Option value="Tạm dừng">Tạm dừng</Select.Option>
            </Select>
          </Col>
          <Col xs={24} md={8} style={{ textAlign: 'right' }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => {
              setEditingCourse(null);
              setIsModalOpen(true);
              form.resetFields();
            }}>
              Thêm khóa học
            </Button>
          </Col>
        </Row>
      </div>

      
      <div className="table-section">
        <Table 
          dataSource={filteredCourses} 
          columns={columns} 
          rowKey="id" 
          pagination={{ pageSize: 5 }}
          scroll={{ x: 800 }}
        />
      </div>

     
      <Modal 
        title={editingCourse ? "Chỉnh sửa khóa học" : "Tạo khóa học mới"} 
        visible={isModalOpen} 
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item 
            name="courseName" 
            label="Tên khóa học" 
            rules={[{ required: true, message: 'Không được để trống!' }, { max: 100, message: 'Tối đa 100 ký tự!' }]}
          >
            <Input placeholder="Nhập tên khóa học..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="teacherName" label="Giảng viên" rules={[{ required: true }]}>
                <Select>
                  {teachers.map(t => <Select.Option key={t} value={t}>{t}</Select.Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
                <Select>
                  <Select.Option value="Đang mở">Đang mở</Select.Option>
                  <Select.Option value="Đã kết thúc">Đã kết thúc</Select.Option>
                  <Select.Option value="Tạm dừng">Tạm dừng</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="studentCount" label="Số lượng học viên" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="description" label="Mô tả khóa học (HTML)">
            <Input.TextArea rows={4} placeholder="Ví dụ:Nội dung quan trọng" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default HocOnline;
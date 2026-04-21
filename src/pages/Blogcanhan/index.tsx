import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Layout, Menu, Card, Row, Col, Tag, Input, Pagination, 
  Table, Button, Modal, Form, Select, Popconfirm, 
  Avatar, Typography, Space, Descriptions, Divider, message 
} from 'antd';
import { 
  EditOutlined, DeleteOutlined, PlusOutlined, 
  SearchOutlined, UserOutlined, ArrowLeftOutlined, 
  EyeOutlined, GithubOutlined, FacebookOutlined 
} from '@ant-design/icons';
import './index.less';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;


interface Post {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string; 
  date: string;
  author: string;
  tags: string[];
  views: number;
  image: string;
  status: 'Nháp' | 'Đã đăng';
}

interface BlogTag {
  name: string;
  count: number;
}

// Tách HomePage thành component riêng để tránh mất focus
interface HomePageProps {
  pagedPosts: Post[];
  filterTag: string | null;
  searchText: string;
  handleViewPost: (post: Post) => void;
  setSearchText: (text: string) => void;
  setFilterTag: (tag: string | null) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  filteredPosts: Post[];
  pageSize: number;
}

const HomePage: React.FC<HomePageProps> = React.memo(({
  pagedPosts, filterTag, searchText, handleViewPost, setSearchText,
  setFilterTag, currentPage, setCurrentPage, filteredPosts, pageSize
}) => (
  <>
    <div style={{ marginBottom: 24, display: 'flex', gap: 16 }}>
      <Input 
        placeholder="Tìm kiếm bài viết..." 
        prefix={<SearchOutlined />} 
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        style={{ width: 300 }}
      />
      {filterTag && <Tag closable onClose={() => setFilterTag(null)}>Đang lọc: {filterTag}</Tag>}
    </div>
    <Row gutter={[24, 24]}>
      {pagedPosts.map(post => (
        <Col xs={24} sm={12} lg={8} key={post.id}>
          <Card
            hoverable
            className="post-card"
            cover={<img alt="cover" src={post.image} />}
            onClick={() => handleViewPost(post)}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>{post.date} • {post.author}</Text>
            <Title level={4} style={{ margin: '8px 0' }}>{post.title}</Title>
            <Paragraph ellipsis={{ rows: 2 }}>{post.summary}</Paragraph>
            <div>
              {post.tags.map(t => (
                <Tag color="blue" key={t} onClick={(e) => { e.stopPropagation(); setFilterTag(t); }}>{t}</Tag>
              ))}
            </div>
          </Card>
        </Col>
      ))}
    </Row>
    <Pagination 
      style={{ marginTop: 40, textAlign: 'center' }}
      current={currentPage}
      total={filteredPosts.length}
      pageSize={pageSize}
      onChange={setCurrentPage}
    />
  </>
));

const PersonalBlog: React.FC = () => {
  
  const [posts, setPosts] = useState<Post[]>([
    { 
      id: 1, title: 'Học React cho người mới', slug: 'hoc-react', 
      summary: 'Lộ trình học React chi tiết từ cơ bản đến nâng cao...', 
      content: '# Chào Doanh\nĐây là nội dung **Markdown**.', 
      date: '2026-04-21', author: 'Vũ Đức Doanh', tags: ['React', 'Frontend'], 
      views: 120, status: 'Đã đăng', image: 'https://picsum.photos/400/200?random=1'
    },
    
  ]);

  const [activePage, setActivePage] = useState('home'); 
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [availableTags, setAvailableTags] = useState<string[]>(['React', 'Frontend', 'NodeJS', 'Security']);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [searchTitle, setSearchTitle] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchText), 300);
    return () => clearTimeout(handler);
  }, [searchText]);

 
  const filteredPosts = useMemo(() => {
    return posts.filter(p => {
      const matchSearch = p.title.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchTag = filterTag ? p.tags.includes(filterTag) : true;
      const matchStatus = p.status === 'Đã đăng';
      return matchSearch && matchTag && matchStatus;
    });
  }, [posts, debouncedSearch, filterTag]);

  const adminFilteredPosts = useMemo(() => {
    return posts.filter(p => {
      const matchTitle = p.title.toLowerCase().includes(searchTitle.toLowerCase());
      const matchStatus = filterStatus ? p.status === filterStatus : true;
      return matchTitle && matchStatus;
    });
  }, [posts, searchTitle, filterStatus]);

  const pageSize = 9;
  const pagedPosts = filteredPosts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

 
  const handleViewPost = (post: Post) => {
    setPosts(posts.map(p => p.id === post.id ? { ...p, views: p.views + 1 } : p));
    setSelectedPost(post);
    setActivePage('detail');
    window.scrollTo(0, 0);
  };

  const handleSavePost = (values: any) => {
    if (editingPost) {
      setPosts(posts.map(p => p.id === editingPost.id ? { ...p, ...values } : p));
    } else {
      const newPost = { 
        ...values, 
        id: Date.now(), 
        date: new Date().toISOString().split('T')[0],
        views: 0,
        author: 'Vũ Đức Doanh'
      };
      setPosts([newPost, ...posts]);
    }
    setIsModalOpen(false);
    setEditingPost(null);
    form.resetFields();
    message.success(editingPost ? 'Đã cập nhật bài viết!' : 'Đã lưu bài viết!');
  };

  
  const DetailPage = () => (
    <div style={{ background: '#fff', padding: 40, borderRadius: 12 }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => setActivePage('home')}>Quay lại</Button>
      <Divider />
      <Title>{selectedPost?.title}</Title>
      <Space split={<Divider type="vertical" />}>
        <Text strong>{selectedPost?.author}</Text>
        <Text type="secondary">{selectedPost?.date}</Text>
        <Text><EyeOutlined /> {selectedPost?.views} lượt xem</Text>
      </Space>
      <div style={{ margin: '20px 0' }}>
        {selectedPost?.tags.map(t => <Tag key={t} color="cyan">{t}</Tag>)}
      </div>
      <div className="markdown-render">
        
        <div dangerouslySetInnerHTML={{ __html: selectedPost?.content || '' }} />
      </div>
      
      <Divider orientation="left">Bài viết liên quan</Divider>
      <Row gutter={16}>
        {posts.filter(p => p.id !== selectedPost?.id && p.tags.some(t => selectedPost?.tags.includes(t))).slice(0, 3).map(p => (
          <Col span={8} key={p.id}>
            <Card size="small" title={p.title} onClick={() => handleViewPost(p)} hoverable />
          </Col>
        ))}
      </Row>
    </div>
  );

  // 5. QUẢN LÝ THẺ
  const TagsPage = () => {
    const [isTagModalOpen, setIsTagModalOpen] = useState(false);
    const [editingTag, setEditingTag] = useState<string | null>(null);
    const [tagForm] = Form.useForm();

    const tagCounts = useMemo(() => {
      const counts: Record<string, number> = {};
      availableTags.forEach(tag => counts[tag] = 0);
      posts.forEach(post => post.tags.forEach(tag => counts[tag] = (counts[tag] || 0) + 1));
      return counts;
    }, [posts, availableTags]);

    const handleSaveTag = (values: any) => {
      if (editingTag) {
        setAvailableTags(availableTags.map(t => t === editingTag ? values.name : t));
        setPosts(posts.map(p => ({ ...p, tags: p.tags.map(t => t === editingTag ? values.name : t) })));
      } else {
        setAvailableTags([...availableTags, values.name]);
      }
      setIsTagModalOpen(false);
      setEditingTag(null);
      tagForm.resetFields();
    };

    const handleEditTag = (tag: string) => {
      setEditingTag(tag);
      tagForm.setFieldsValue({ name: tag });
      setIsTagModalOpen(true);
    };

    const handleDeleteTag = (tag: string) => {
      setAvailableTags(availableTags.filter(t => t !== tag));
      setPosts(posts.map(p => ({ ...p, tags: p.tags.filter(t => t !== tag) })));
    };

    return (
      <div style={{ background: '#fff', padding: 20, borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <Title level={4}>Quản lý thẻ</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingTag(null); tagForm.resetFields(); setIsTagModalOpen(true); }}>Thêm thẻ</Button>
        </div>
        <Table
          dataSource={availableTags.map(tag => ({ name: tag, count: tagCounts[tag] }))}
          columns={[
            { title: 'Tên thẻ', dataIndex: 'name' },
            { title: 'Số bài viết', dataIndex: 'count' },
            { title: 'Thao tác', render: (_, record) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} onClick={() => handleEditTag(record.name)} />
                <Popconfirm title="Xác nhận xóa thẻ?" onConfirm={() => handleDeleteTag(record.name)}>
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            )}
          ]}
        />
        <Modal title={editingTag ? "Sửa thẻ" : "Thêm thẻ"} visible={isTagModalOpen} onCancel={() => setIsTagModalOpen(false)} onOk={() => tagForm.submit()}>
          <Form form={tagForm} layout="vertical" onFinish={handleSaveTag}>
            <Form.Item name="name" label="Tên thẻ" rules={[{required: true}]}><Input /></Form.Item>
          </Form>
        </Modal>
      </div>
    );
  };

  return (
    <Layout className="blog-container">
      <Header className="blog-header">
        <Title level={3} style={{ margin: 0, color: '#1890ff' }}>MY BLOG</Title>
        <Menu 
          mode="horizontal" 
          selectedKeys={[activePage]} 
          onClick={({ key }) => setActivePage(key)}
          items={[
            { key: 'home', label: 'Trang chủ' },
            { key: 'about', label: 'Giới thiệu' },
            { key: 'admin', label: 'Quản lý' },
            { key: 'tags', label: 'Quản lý thẻ' },
          ]}
        />
      </Header>

      <Content className="content-body">
        {activePage === 'home' && (
          <HomePage 
            pagedPosts={pagedPosts}
            filterTag={filterTag}
            searchText={searchText}
            handleViewPost={handleViewPost}
            setSearchText={setSearchText}
            setFilterTag={setFilterTag}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            filteredPosts={filteredPosts}
            pageSize={pageSize}
          />
        )}
        {activePage === 'detail' && <DetailPage />}
        
        
        {activePage === 'about' && (
          <Card style={{ textAlign: 'center', borderRadius: 15 }}>
            <Avatar size={120} icon={<UserOutlined />} src="https://via.placeholder.com/120" />
            <Title level={2}>Vũ Đức Doanh</Title>
            <Text type="secondary">Sinh viên IT & Information Security</Text>
            <Paragraph style={{ maxWidth: 600, margin: '20px auto' }}>
              Đam mê lập trình Full-stack và tìm hiểu về An toàn thông tin. 
              Thích chia sẻ kiến thức qua các bài viết kỹ thuật.
            </Paragraph>
            <Space size="large">
              <Button icon={<GithubOutlined />} shape="circle" />
              <Button icon={<FacebookOutlined />} shape="circle" />
            </Space>
            <Divider />
            <Title level={4}>Kỹ năng</Title>
            <Space wrap>
              {['React', 'TypeScript', 'NodeJS', 'Security'].map(s => <Tag key={s} color="blue">{s}</Tag>)}
            </Space>
          </Card>
        )}

        
        {activePage === 'admin' && (
          <div style={{ background: '#fff', padding: 20, borderRadius: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <Title level={4}>Quản lý bài viết</Title>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingPost(null); form.resetFields(); setIsModalOpen(true); }}>Bài viết mới</Button>
            </div>
            <div style={{ marginBottom: 20, display: 'flex', gap: 16 }}>
              <Input 
                placeholder="Tìm kiếm tiêu đề..." 
                prefix={<SearchOutlined />} 
                onChange={(e) => setSearchTitle(e.target.value)}
                style={{ width: 300 }}
              />
              <Select 
                placeholder="Lọc theo trạng thái" 
                allowClear 
                onChange={setFilterStatus}
                style={{ width: 200 }}
                options={[
                  { value: 'Nháp', label: 'Nháp' },
                  { value: 'Đã đăng', label: 'Đã đăng' }
                ]}
              />
            </div>
            <Table 
              dataSource={adminFilteredPosts} 
              columns={[
                { title: 'Tiêu đề', dataIndex: 'title' },
                { title: 'Trạng thái', dataIndex: 'status', render: (s) => <Tag color={s === 'Đã đăng' ? 'green' : 'orange'}>{s}</Tag> },
                { title: 'Lượt xem', dataIndex: 'views', sorter: (a, b) => a.views - b.views },
                { title: 'Ngày tạo', dataIndex: 'date' },
                { title: 'Thao tác', render: (_, record) => (
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingPost(record); form.setFieldsValue(record); setIsModalOpen(true); }} />
                    <Popconfirm title="Xác nhận xóa bài viết?" onConfirm={() => setPosts(posts.filter(p => p.id !== record.id))}>
                      <Button size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </Space>
                )}
              ]}
            />
          </div>
        )}

        
        {activePage === 'tags' && <TagsPage />}
      </Content>

      <Modal title={editingPost ? "Sửa bài viết" : "Soạn thảo bài viết"} visible={isModalOpen} onCancel={() => { setIsModalOpen(false); setEditingPost(null); form.resetFields(); }} onOk={() => form.submit()} width={800}>
        <Form form={form} layout="vertical" onFinish={handleSavePost}>
          <Form.Item name="title" label="Tiêu đề" rules={[{required: true}]}><Input /></Form.Item>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="slug" label="Slug"><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="status" label="Trạng thái"><Select options={[{value: 'Nháp'}, {value: 'Đã đăng'}]}/></Form.Item></Col>
          </Row>
          <Form.Item name="image" label="Link ảnh đại diện"><Input /></Form.Item>
          <Form.Item name="summary" label="Tóm tắt bài viết"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="content" label="Nội dung (Markdown)"><Input.TextArea rows={6} /></Form.Item>
          <Form.Item name="tags" label="Thẻ (Tags)"><Select mode="multiple" options={availableTags.map(t => ({value: t}))} placeholder="Chọn thẻ" /></Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default PersonalBlog;
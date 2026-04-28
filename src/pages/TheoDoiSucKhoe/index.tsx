import React, { useState } from 'react';
import { 
  Layout, Card, Row, Col, Statistic, Table, Tag, Button, Modal, 
  Form, Input, Select, DatePicker, Popconfirm, Timeline, Progress, 
  Drawer, Segmented, Space, Typography, InputNumber, message, Divider
} from 'antd';
import { 
  FireOutlined, ThunderboltOutlined, TrophyOutlined, HistoryOutlined,
  PlusOutlined, EditOutlined, DeleteOutlined, HeartOutlined, 
  InfoCircleOutlined
} from '@ant-design/icons';
import moment from 'moment';
import './index.less';

const { Content } = Layout;
const { Title, Text } = Typography;


interface Workout {
  id: number;
  date: string;
  type: 'Cardio' | 'Strength' | 'Yoga' | 'HIIT' | 'Other';
  duration: number;
  calories: number;
  note: string;
  status: 'Hoàn thành' | 'Bỏ lỡ';
}

interface HealthMetric {
  id: number;
  date: string;
  weight: number;
  height: number;
  heartRate: number;
  sleepHours: number;
}

interface Exercise {
  id: number;
  name: string;
  muscleGroup: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Full Body' | 'Other';
  difficulty: 'Dễ' | 'Trung bình' | 'Khó';
  description: string;
  caloriesPerHour: number;
  instructions: string;
}

interface FitnessGoal {
  id: number;
  title: string;
  type: string;
  targetValue: number;
  currentValue: number;
  deadline: string;
  status: 'Đang thực hiện' | 'Đã đạt' | 'Đã hủy';
}

const FitnessApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  
  const [workouts, setWorkouts] = useState<Workout[]>([
    { id: 1, date: '2026-04-25', type: 'Cardio', duration: 45, calories: 300, note: 'Chạy bộ công viên', status: 'Hoàn thành' },
    { id: 2, date: '2026-04-26', type: 'Strength', duration: 60, calories: 400, note: 'Tập ngực và tay sau', status: 'Hoàn thành' },
  ]);

  const [metrics, setMetrics] = useState<HealthMetric[]>([
    { id: 1, date: '2026-04-20', weight: 70, height: 175, heartRate: 65, sleepHours: 7.5 },
  ]);

  const [exercises, setExercises] = useState<Exercise[]>([
    { id: 1, name: 'Bench Press', muscleGroup: 'Chest', difficulty: 'Trung bình', description: 'Bài tập ngực cơ bản với đòn tạ', caloriesPerHour: 450, instructions: 'Nằm trên ghế, đưa đòn tạ lên, hạ xuống bằng kiểm soát.' },
    { id: 2, name: 'Deadlift', muscleGroup: 'Back', difficulty: 'Khó', description: 'Kéo tạ từ sàn để phát triển lưng dưới và chân', caloriesPerHour: 520, instructions: 'Giữ lưng thẳng, kéo tạ lên đến hông, sau đó hạ xuống.' },
    { id: 3, name: 'Squat', muscleGroup: 'Legs', difficulty: 'Trung bình', description: 'Tập chân và mông với tư thế ngồi xổm', caloriesPerHour: 480, instructions: 'Giữ lưng thẳng, hạ thấp đến vuông gối rồi đứng lên.' },
  ]);

  const [goals, setGoals] = useState<FitnessGoal[]>([
    { id: 1, title: 'Giảm mỡ bụng', type: 'Giảm cân', targetValue: 65, currentValue: 70, deadline: '2026-06-01', status: 'Đang thực hiện' }
  ]);

  const [isWorkoutModalOpen, setIsWorkoutModalOpen] = useState(false);
  const [isMetricModalOpen, setIsMetricModalOpen] = useState(false);
  const [isExerciseDetailOpen, setIsExerciseDetailOpen] = useState(false);
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);
  const [isGoalDrawerOpen, setIsGoalDrawerOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [editingMetric, setEditingMetric] = useState<HealthMetric | null>(null);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [exerciseGroupFilter, setExerciseGroupFilter] = useState<string[]>([]);
  const [exerciseDifficultyFilter, setExerciseDifficultyFilter] = useState<string[]>([]);
  const [goalStatusFilter, setGoalStatusFilter] = useState<'Tất cả' | 'Đang thực hiện' | 'Đã đạt' | 'Đã hủy'>('Tất cả');
  const [form] = Form.useForm();
  const [metricForm] = Form.useForm();
  const [exerciseForm] = Form.useForm();
  const [goalForm] = Form.useForm();

  
  const getBMIData = (weight: number, heightCm: number) => {
    const heightM = heightCm / 100;
    const bmi = weight / (heightM * heightM);
    let category = { label: '', color: '' };

    if (bmi < 18.5) category = { label: 'Thiếu cân', color: 'blue' };
    else if (bmi < 25) category = { label: 'Bình thường', color: 'green' };
    else if (bmi < 30) category = { label: 'Thừa cân', color: 'orange' };
    else category = { label: 'Béo phì', color: 'red' };

    return { value: bmi.toFixed(1), ...category };
  };

  
  const renderDashboard = () => (
    <div className="dashboard-content">
      <Row gutter={[16, 16]}>
        <Col span={6}><Card className="stat-card"><Statistic title="Buổi tập/tháng" value={workouts.length} prefix={<HistoryOutlined />} valueStyle={{color: '#1890ff'}} /></Card></Col>
        <Col span={6}><Card className="stat-card"><Statistic title="Calo đốt cháy" value={1250} prefix={<FireOutlined />} valueStyle={{color: '#f5222d'}} /></Card></Col>
        <Col span={6}><Card className="stat-card"><Statistic title="Chuỗi tập (Streak)" value={5} suffix="ngày" prefix={<ThunderboltOutlined />} valueStyle={{color: '#faad14'}} /></Card></Col>
        <Col span={6}><Card className="stat-card"><Statistic title="Mục tiêu" value={75} suffix="%" prefix={<TrophyOutlined />} valueStyle={{color: '#52c41a'}} /></Card></Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col span={16}>
          <Card title="Tiến trình cân nặng">
            <div style={{ height: 200, background: '#fafafa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Text type="secondary">[Biểu đồ đường thay đổi cân nặng hiển thị ở đây]</Text>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Hoạt động gần đây">
            <Timeline mode="left">
              {workouts.slice(0, 5).map(w => (
                <Timeline.Item key={w.id} color={w.type === 'Cardio' ? 'blue' : 'green'}>
                  <Text strong>{w.type}</Text> - {w.duration} phút
                  <br /><Text type="secondary" style={{fontSize: 12}}>{w.date}</Text>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Col>
      </Row>
    </div>
  );

  
  const renderWorkoutLog = () => {
    const columns = [
      { title: 'Ngày', dataIndex: 'date' },
      { title: 'Bài tập', dataIndex: 'type', render: (t: string) => <Tag color="purple">{t}</Tag> },
      { title: 'Thời lượng', dataIndex: 'duration', render: (d: number) => `${d} phút` },
      { title: 'Calo', dataIndex: 'calories' },
      { title: 'Trạng thái', dataIndex: 'status', render: (s: string) => <Tag color={s === 'Hoàn thành' ? 'success' : 'error'}>{s}</Tag> },
      { title: 'Thao tác', render: (_: any, record: Workout) => (
        <Space>
          <Button 
            icon={<EditOutlined />} 
            size="small" 
            onClick={() => {
              setEditingWorkout(record);
              form.setFieldsValue({
                ...record,
                date: moment(record.date, 'YYYY-MM-DD')
              });
              setIsWorkoutModalOpen(true);
            }}
          />
          <Popconfirm title="Xóa buổi tập này?" onConfirm={() => setWorkouts(workouts.filter(w => w.id !== record.id))}>
            <Button icon={<DeleteOutlined />} size="small" danger />
          </Popconfirm>
        </Space>
      )}
    ];
    return (
      <Card title="Nhật ký tập luyện" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingWorkout(null); form.resetFields(); setIsWorkoutModalOpen(true); }}>Thêm buổi tập</Button>}>
        <Table dataSource={workouts} columns={columns} rowKey="id" />
      </Card>
    );
  };

  
  const renderHealthMetrics = () => {
    const columns = [
      { title: 'Ngày', dataIndex: 'date' },
      { title: 'Cân nặng', dataIndex: 'weight', render: (v: number) => `${v} kg` },
      { title: 'Chiều cao', dataIndex: 'height', render: (v: number) => `${v} cm` },
      { 
        title: 'BMI', 
        render: (_: any, record: HealthMetric) => {
          const bmi = getBMIData(record.weight, record.height);
          return <Tag color={bmi.color} className="bmi-tag">{bmi.value} - {bmi.label}</Tag>;
        }
      },
      { title: 'Nhịp tim', dataIndex: 'heartRate', render: (v: number) => `${v} bpm` },
      { title: 'Giấc ngủ', dataIndex: 'sleepHours', render: (v: number) => `${v}h` },
      { title: 'Thao tác', render: (_: any, record: HealthMetric) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            size="small"
            onClick={() => {
              setEditingMetric(record);
              metricForm.setFieldsValue({
                ...record,
                date: moment(record.date, 'YYYY-MM-DD')
              });
              setIsMetricModalOpen(true);
            }}
          />
          <Popconfirm title="Xóa chỉ số này?" onConfirm={() => setMetrics(metrics.filter(m => m.id !== record.id))}>
            <Button icon={<DeleteOutlined />} size="small" danger />
          </Popconfirm>
        </Space>
      )}
    ];

    return (
      <Card
        title="Chỉ số cơ thể"
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingMetric(null); metricForm.resetFields(); setIsMetricModalOpen(true); }}>Thêm chỉ số</Button>}
      >
        <Table dataSource={metrics} columns={columns} rowKey="id" />
      </Card>
    );
  };

  const renderExerciseLibrary = () => {
    const filteredExercises = exercises.filter(exercise => {
      const matchesSearch = exercise.name.toLowerCase().includes(exerciseSearch.toLowerCase());
      const matchesGroup = exerciseGroupFilter.length === 0 || exerciseGroupFilter.includes(exercise.muscleGroup);
      const matchesDifficulty = exerciseDifficultyFilter.length === 0 || exerciseDifficultyFilter.includes(exercise.difficulty);
      return matchesSearch && matchesGroup && matchesDifficulty;
    });

    return (
      <div className="exercise-library">
        <div style={{ marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <Input.Search
            placeholder="Tìm kiếm bài tập"
            enterButton
            value={exerciseSearch}
            onChange={(e) => setExerciseSearch(e.target.value)}
            style={{ minWidth: 240 }}
          />
          <Select
            mode="multiple"
            allowClear
            placeholder="Lọc theo nhóm cơ"
            value={exerciseGroupFilter}
            onChange={setExerciseGroupFilter}
            style={{ minWidth: 240 }}
            options={[
              { label: 'Chest', value: 'Chest' },
              { label: 'Back', value: 'Back' },
              { label: 'Legs', value: 'Legs' },
              { label: 'Shoulders', value: 'Shoulders' },
              { label: 'Arms', value: 'Arms' },
              { label: 'Core', value: 'Core' },
              { label: 'Full Body', value: 'Full Body' },
            ]}
          />
          <Select
            mode="multiple"
            allowClear
            placeholder="Lọc theo độ khó"
            value={exerciseDifficultyFilter}
            onChange={setExerciseDifficultyFilter}
            style={{ minWidth: 220 }}
            options={[
              { label: 'Dễ', value: 'Dễ' },
              { label: 'Trung bình', value: 'Trung bình' },
              { label: 'Khó', value: 'Khó' },
            ]}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingExercise(null); exerciseForm.resetFields(); setIsExerciseModalOpen(true); }}>
            Thêm bài tập
          </Button>
        </div>
        <Row gutter={[16, 16]}>
          {filteredExercises.map(exercise => (
            <Col span={8} key={exercise.id}>
              <Card
                hoverable
                className="exercise-card"
                title={exercise.name}
                extra={
                  <Space>
                    <Button
                      icon={<EditOutlined />}
                      size="small"
                      onClick={(event) => {
                        event.stopPropagation();
                        setEditingExercise(exercise);
                        exerciseForm.setFieldsValue({
                          ...exercise,
                        });
                        setIsExerciseModalOpen(true);
                      }}
                    />
                    <Popconfirm title="Xóa bài tập này?" onConfirm={() => setExercises(exercises.filter(item => item.id !== exercise.id))}>
                      <Button icon={<DeleteOutlined />} size="small" danger />
                    </Popconfirm>
                  </Space>
                }
                onClick={() => {
                  setSelectedExercise(exercise);
                  setIsExerciseDetailOpen(true);
                }}
              >
                <Tag color="blue">{exercise.muscleGroup}</Tag>
                <Tag color={exercise.difficulty === 'Khó' ? 'red' : exercise.difficulty === 'Trung bình' ? 'gold' : 'green'}>{exercise.difficulty}</Tag>
                <p style={{ marginTop: 12 }}>{exercise.description}</p>
                <Text type="secondary">{exercise.caloriesPerHour} cal/giờ</Text>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    );
  };

  
  const renderGoals = () => {
    const filteredGoals = goalStatusFilter === 'Tất cả' ? goals : goals.filter(goal => goal.status === goalStatusFilter);

    return (
      <div className="goals-section">
        <div style={{ marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
          <Segmented
            options={['Tất cả', 'Đang thực hiện', 'Đã đạt', 'Đã hủy']}
            value={goalStatusFilter}
            onChange={(value) => setGoalStatusFilter(value as any)}
          />
          <Button type="primary" onClick={() => setIsGoalDrawerOpen(true)}>Mục tiêu mới</Button>
        </div>
        <Row gutter={[16, 16]}>
          {filteredGoals.map(goal => {
            const percent = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
            const statusColor = goal.status === 'Đã đạt' ? 'success' : goal.status === 'Đã hủy' ? 'default' : 'processing';
            return (
              <Col span={8} key={goal.id}>
                <Card className="goal-card" title={goal.title} extra={<Tag color={statusColor}>{goal.type}</Tag>}>
                  <div style={{ marginBottom: 10 }}>
                    <Text type="secondary">Hiện tại: </Text>
                    <InputNumber
                      size="small"
                      value={goal.currentValue}
                      min={0}
                      max={goal.targetValue}
                      onChange={(val) => setGoals(goals.map(g => g.id === goal.id ? { ...g, currentValue: val || 0 } : g))}
                    />
                    <Text type="secondary"> / Mục tiêu: {goal.targetValue}</Text>
                  </div>
                  <Progress percent={percent} status={percent >= 100 ? 'success' : 'active'} />
                  <Divider style={{ margin: '12px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text type="secondary">Hạn: {goal.deadline}</Text>
                    <Popconfirm title="Xóa mục tiêu?" onConfirm={() => setGoals(goals.filter(g => g.id !== goal.id))}>
                      <Button type="link" danger icon={<DeleteOutlined />} size="small" />
                    </Popconfirm>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      </div>
    );
  };

  return (
    <Layout className="fitness-container">
      <div style={{ marginBottom: 24, textAlign: 'center' }}>
        <Title level={2}><HeartOutlined style={{ color: '#ff4d4f' }} /> TRACK YOUR HEALTH</Title>
        <Segmented 
          size="large"
          options={[
            { label: 'Dashboard', value: 'dashboard', icon: <ThunderboltOutlined /> },
            { label: 'Tập luyện', value: 'workout', icon: <HistoryOutlined /> },
            { label: 'Chỉ số', value: 'metrics', icon: <InfoCircleOutlined /> },
            { label: 'Mục tiêu', value: 'goals', icon: <TrophyOutlined /> },
            { label: 'Thư viện', value: 'library', icon: <HeartOutlined /> },
          ]} 
          value={activeTab}
          onChange={(v) => setActiveTab(v as string)}
        />
      </div>

      <Content>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'workout' && renderWorkoutLog()}
        {activeTab === 'metrics' && renderHealthMetrics()}
        {activeTab === 'goals' && renderGoals()}
        {activeTab === 'library' && renderExerciseLibrary()}
      </Content>

      
      <Modal 
        title={editingWorkout ? "Chỉnh sửa buổi tập" : "Ghi lại buổi tập"} 
        visible={isWorkoutModalOpen} 
        onCancel={() => {
          setIsWorkoutModalOpen(false);
          setEditingWorkout(null);
          form.resetFields();
        }} 
        onOk={() => form.submit()}
      >
        <Form 
          form={form} 
          layout="vertical"
          onFinish={(values) => {
            const processedDate = values.date ? values.date.format('YYYY-MM-DD') : values.date;
            
            const processedValues = {
              ...values,
              date: processedDate,
              note: values.note || ''
            };
            
            if (editingWorkout) {
              
              setWorkouts(workouts.map(w => w.id === editingWorkout.id ? {...w, ...processedValues} : w));
              message.success('Đã cập nhật buổi tập!');
            } else {
              
              const newWorkout = {
                id: Date.now(),
                ...processedValues
              };
              setWorkouts([...workouts, newWorkout]);
              message.success('Đã thêm buổi tập!');
            }
            setIsWorkoutModalOpen(false);
            setEditingWorkout(null);
            form.resetFields();
          }}
        >
          <Form.Item name="date" label="Ngày tập" rules={[{required: true}]}>
            <DatePicker 
              style={{ width: '100%' }} 
              format="YYYY-MM-DD"
            />
          </Form.Item>
          <Form.Item name="type" label="Loại bài tập" rules={[{required: true}]}><Select options={[{value:'Cardio'}, {value:'Strength'}, {value:'Yoga'}, {value:'HIIT'}, {value:'Other'}]} /></Form.Item>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="duration" label="Thời lượng (phút)" rules={[{required: true}]}><InputNumber style={{width:'100%'}} min={1} /></Form.Item></Col>
            <Col span={12}><Form.Item name="calories" label="Calo ước tính" rules={[{required: true}]}><InputNumber style={{width:'100%'}} min={0} /></Form.Item></Col>
          </Row>
          <Form.Item name="status" label="Trạng thái" rules={[{required: true}]}><Select options={[{value:'Hoàn thành'}, {value:'Bỏ lỡ'}]} /></Form.Item>
          <Form.Item name="note" label="Ghi chú"><Input.TextArea placeholder="Mô tả buổi tập..." /></Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingMetric ? "Chỉnh sửa chỉ số sức khỏe" : "Thêm chỉ số sức khỏe"}
        visible={isMetricModalOpen}
        onCancel={() => {
          setIsMetricModalOpen(false);
          setEditingMetric(null);
          metricForm.resetFields();
        }}
        onOk={() => metricForm.submit()}
      >
        <Form
          form={metricForm}
          layout="vertical"
          onFinish={(values) => {
            const processedDate = values.date ? values.date.format('YYYY-MM-DD') : values.date;
            const newMetric: HealthMetric = {
              id: editingMetric ? editingMetric.id : Date.now(),
              date: processedDate,
              weight: values.weight,
              height: values.height,
              heartRate: values.heartRate,
              sleepHours: values.sleepHours,
            };

            if (editingMetric) {
              setMetrics(metrics.map(m => m.id === editingMetric.id ? newMetric : m));
              message.success('Đã cập nhật chỉ số sức khỏe!');
            } else {
              setMetrics([...metrics, newMetric]);
              message.success('Đã thêm chỉ số sức khỏe!');
            }

            setIsMetricModalOpen(false);
            setEditingMetric(null);
            metricForm.resetFields();
          }}
        >
          <Form.Item name="date" label="Ngày" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="weight" label="Cân nặng (kg)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="height" label="Chiều cao (cm)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="heartRate" label="Nhịp tim lúc nghỉ (bpm)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sleepHours" label="Giờ ngủ" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} step={0.5} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Modal
        title={editingExercise ? 'Chỉnh sửa bài tập' : 'Thêm bài tập'}
        visible={isExerciseModalOpen}
        onCancel={() => {
          setIsExerciseModalOpen(false);
          setEditingExercise(null);
          exerciseForm.resetFields();
        }}
        onOk={() => exerciseForm.submit()}
      >
        <Form
          form={exerciseForm}
          layout="vertical"
          onFinish={(values) => {
            const newExercise: Exercise = {
              id: editingExercise ? editingExercise.id : Date.now(),
              name: values.name,
              muscleGroup: values.muscleGroup,
              difficulty: values.difficulty,
              description: values.description,
              caloriesPerHour: values.caloriesPerHour,
              instructions: values.instructions,
            };

            if (editingExercise) {
              setExercises(exercises.map(item => item.id === editingExercise.id ? newExercise : item));
              message.success('Đã cập nhật bài tập!');
            } else {
              setExercises([...exercises, newExercise]);
              message.success('Đã thêm bài tập!');
            }

            setIsExerciseModalOpen(false);
            setEditingExercise(null);
            exerciseForm.resetFields();
          }}
        >
          <Form.Item name="name" label="Tên bài tập" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="muscleGroup" label="Nhóm cơ" rules={[{ required: true }]}>
            <Select options={[
              { value: 'Chest', label: 'Chest' },
              { value: 'Back', label: 'Back' },
              { value: 'Legs', label: 'Legs' },
              { value: 'Shoulders', label: 'Shoulders' },
              { value: 'Arms', label: 'Arms' },
              { value: 'Core', label: 'Core' },
              { value: 'Full Body', label: 'Full Body' },
              { value: 'Other', label: 'Other' },
            ]} />
          </Form.Item>
          <Form.Item name="difficulty" label="Mức độ khó" rules={[{ required: true }]}>
            <Select options={[
              { value: 'Dễ', label: 'Dễ' },
              { value: 'Trung bình', label: 'Trung bình' },
              { value: 'Khó', label: 'Khó' },
            ]} />
          </Form.Item>
          <Form.Item name="description" label="Mô tả ngắn" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="caloriesPerHour" label="Calo đốt trung bình/giờ" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="instructions" label="Hướng dẫn thực hiện" rules={[{ required: true }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={selectedExercise?.name}
        visible={isExerciseDetailOpen}
        onCancel={() => {
          setIsExerciseDetailOpen(false);
          setSelectedExercise(null);
        }}
        footer={null}
      >
        {selectedExercise && (
          <div>
            <Tag color="blue">{selectedExercise.muscleGroup}</Tag>
            <Tag color={selectedExercise.difficulty === 'Khó' ? 'red' : selectedExercise.difficulty === 'Trung bình' ? 'gold' : 'green'}>
              {selectedExercise.difficulty}
            </Tag>
            <p style={{ marginTop: 12 }}>{selectedExercise.description}</p>
            <p><strong>Calo:</strong> {selectedExercise.caloriesPerHour} cal/giờ</p>
            <Divider />
            <Title level={5}>Hướng dẫn</Title>
            <p>{selectedExercise.instructions}</p>
          </div>
        )}
      </Modal>

      
      <Drawer title="Tạo mục tiêu mới" width={400} visible={isGoalDrawerOpen} onClose={() => { setIsGoalDrawerOpen(false); goalForm.resetFields(); }}>
        <Form form={goalForm} layout="vertical" onFinish={(values) => {
          setGoals([...goals, {
            id: Date.now(),
            title: values.title,
            type: values.type,
            targetValue: values.targetValue,
            currentValue: values.currentValue || 0,
            deadline: values.deadline.format('YYYY-MM-DD'),
            status: 'Đang thực hiện',
          }] as FitnessGoal[]);
          setIsGoalDrawerOpen(false);
          goalForm.resetFields();
          message.success('Đã thêm mục tiêu mới!');
        }}>
          <Form.Item name="title" label="Tên mục tiêu" rules={[{ required: true }]}><Input placeholder="VD: Giảm 5kg mỡ" /></Form.Item>
          <Form.Item name="type" label="Loại mục tiêu" rules={[{ required: true }]}><Select options={[{value:'Giảm cân'}, {value:'Tăng cơ'}, {value:'Cải thiện sức bền'}, {value:'Khác'}]} /></Form.Item>
          <Form.Item name="targetValue" label="Giá trị mục tiêu" rules={[{ required: true }]}><InputNumber style={{width:'100%'}} min={0} /></Form.Item>
          <Form.Item name="currentValue" label="Giá trị hiện tại"><InputNumber style={{width:'100%'}} min={0} /></Form.Item>
          <Form.Item name="deadline" label="Thời hạn" rules={[{ required: true }]}><DatePicker style={{width:'100%'}} format="YYYY-MM-DD" /></Form.Item>
          <Button type="primary" block onClick={() => goalForm.submit()}>Thiết lập</Button>
        </Form>
      </Drawer>
    </Layout>
  );
};

export default FitnessApp;
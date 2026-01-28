import { Tabs, Card } from 'antd';
import './components/style.less';
import { unitName } from '@/services/base/constant';
import { useModel } from 'umi';
import Dashboard from '../Dashboard';
import SanPham from '../SanPham';
import DonHang from '../DonHang';

const TrangChu = () => {
	const { data } = useModel('randomuser');

	return (
		<Card bodyStyle={{ height: '100%' }}>
			<Tabs defaultActiveKey="1" style={{ marginBottom: 24 }}>
				<Tabs.TabPane tab="Bảng điều khiển" key="1">
					<Dashboard />
				</Tabs.TabPane>
				<Tabs.TabPane tab="Quản lý sản phẩm" key="2">
					<SanPham />
				</Tabs.TabPane>
				<Tabs.TabPane tab="Quản lý đơn hàng" key="3">
					<DonHang />
				</Tabs.TabPane>
			</Tabs>
		</Card>
	);
};

export default TrangChu;

export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
		path: '/todo-list',
		name: 'TodoList',
		icon: 'OrderedListOutlined',
		component: './TodoList',
	},
	{
	
		path: '/san-pham',
		name: 'Quản lý sản phẩm',
		icon: 'ShoppingOutlined',
		component: './SanPham',
	},

	{
		path: '/game',
		name: 'Game',
		component: './Game',
	},

	{
        path: '/quan-ly-mon-hoc',
		name: 'Quản lý môn học',
		component: './Quanlymonhoc',
	},

	{
		path: '/oan-tu-ti',
		name: 'Oẳn tù tì',
		component: './oantuti',
	},

	{
		path: '/quan-ly-cau-hoi',
		name: 'Quản lý câu hỏi',
		component: './quanlycauhoi',
	},

	{
		path:'/don-hang',
		name:'BT02',
		icon: 'SketchOutlined',
		component:'./DonHang',
	},
	{
		path:'/du-lich',
		name:'Du Lịch',
		component:'./DuLich',
	},

	// DANH MUC HE THONG
	// {
	// 	name: 'DanhMuSketchOutlined '/danh-muc',
	// 	icon: 'copy',

	{
		path:'/lich-hen',
		name:'Đặt lịch hẹn',
		component:'./LichHen',

	},

	{
		path:'/van-bang',
		name:'Văn bằng',
		icon: 'BoldOutlined',
		component:'./VanBang',

	},

	{
		path:'/cau-lac-bo',
		name:'Câu lạc bộ',
		icon: 'StarOutlined',
		component:'./CauLacBo',

	},

	{
		path:'/hoc-online',
		name:'Học online',
		icon: 'VideoCameraOutlined',
		component:'./HocOnline',
	},
	{
        path: '/blog-ca-nhan',
		name: 'Blog cá nhân',
		component: './Blogcanhan',
	},

	{
		path:'/theo-doi-suc-khoe',
		name:'Theo dõi sức khỏe',
		icon: 'HeartOutlined',
		component:'./TheoDoiSucKhoe',
	},
	{
		path:'/theo-doi-cong-viec',
		name:'Theo dõi công việc',
		icon: 'CheckOutlined',
		component:'./TheoDoiCongViec',
	},

	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },

	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];

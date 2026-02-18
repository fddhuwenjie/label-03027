import { Layout as AntLayout, Menu } from 'antd'
import { DashboardOutlined, UserOutlined, LogoutOutlined } from '@ant-design/icons'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'

const { Sider, Content } = AntLayout

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    navigate('/login')
  }

  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: '仪表盘' },
    { key: '/users', icon: <UserOutlined />, label: '用户管理' }
  ]

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider 
        theme="light" 
        width={240}
        style={{ 
          borderRight: '1px solid #f1f5f9',
          background: '#fff',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ 
          height: '100%',
          display: 'flex', 
          flexDirection: 'column'
        }}>
          {/* Logo */}
          <div style={{ 
            padding: '24px 20px', 
            borderBottom: '1px solid #f1f5f9'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 12 
            }}>
              <span style={{ fontSize: 32 }}>👗</span>
              <div>
                <div style={{ 
                  fontSize: 18, 
                  fontWeight: 700, 
                  background: 'linear-gradient(135deg, #e91e63 0%, #9c27b0 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  橱窗管理
                </div>
                <div style={{ fontSize: 12, color: '#9ca3af' }}>Admin Panel</div>
              </div>
            </div>
          </div>
          
          {/* Menu */}
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ 
              border: 'none',
              padding: '8px 12px'
            }}
          />

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* 退出登录按钮 - 固定在底部 */}
          <div style={{ 
            padding: '16px 20px', 
            borderTop: '1px solid #f1f5f9'
          }}>
            <button
              onClick={handleLogout}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 16px',
                border: 'none',
                borderRadius: 8,
                background: '#fef2f2',
                color: '#ef4444',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 500,
                transition: 'all 0.2s'
              }}
              onMouseOver={e => e.currentTarget.style.background = '#fee2e2'}
              onMouseOut={e => e.currentTarget.style.background = '#fef2f2'}
            >
              <LogoutOutlined />
              退出登录
            </button>
          </div>
        </div>
      </Sider>
      
      <AntLayout style={{ background: '#f8fafc', marginLeft: 240 }}>
        <Content style={{ 
          margin: '32px', 
          padding: '32px', 
          background: '#fff', 
          borderRadius: '16px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          minHeight: 'calc(100vh - 64px)'
        }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  )
}

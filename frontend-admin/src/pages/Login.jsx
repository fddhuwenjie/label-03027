import { Form, Input, Button, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Login() {
  const navigate = useNavigate()

  const onFinish = async (values) => {
    try {
      await api.post('/auth/init').catch(() => {})
      const { data } = await api.post('/auth/login', values)
      if (data.user.role !== 'admin') {
        message.error('需要管理员权限')
        return
      }
      localStorage.setItem('admin_token', data.token)
      navigate('/')
    } catch (err) {
      message.error('登录失败: ' + (err.response?.data?.error || err.message))
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>👗</div>
          <h1 className="login-title" style={{ marginBottom: 8 }}>橱窗管理后台</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>管理员登录</p>
        </div>
        
        <Form 
          layout="vertical" 
          onFinish={onFinish} 
          initialValues={{ email: '', password: '' }}
          size="large"
        >
          <Form.Item 
            name="email" 
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input 
              prefix={<UserOutlined style={{ color: '#9ca3af' }} />} 
              placeholder="用户名" 
              style={{ borderRadius: 12, padding: '12px 16px' }}
            />
          </Form.Item>
          
          <Form.Item 
            name="password" 
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password 
              prefix={<LockOutlined style={{ color: '#9ca3af' }} />} 
              placeholder="密码" 
              style={{ borderRadius: 12, padding: '12px 16px' }}
            />
          </Form.Item>
          
          <Form.Item style={{ marginTop: 32 }}>
            <Button 
              type="primary" 
              htmlType="submit" 
              block
              style={{ 
                height: 52, 
                borderRadius: 12, 
                fontSize: 16, 
                fontWeight: 600 
              }}
            >
              登录
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 24, color: '#9ca3af', fontSize: 13 }}>
          管理员专用登录入口
        </div>
      </div>
    </div>
  )
}

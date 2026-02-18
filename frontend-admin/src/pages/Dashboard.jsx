import { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Table, Spin, Tag } from 'antd'
import { UserOutlined, SkinOutlined, AppstoreOutlined } from '@ant-design/icons'
import api from '../api'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/users/stats').then(res => {
      setStats(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  const columns = [
    { 
      title: '用户名', 
      dataIndex: 'name',
      render: (name) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ 
            width: 36, 
            height: 36, 
            borderRadius: '50%', 
            background: 'linear-gradient(135deg, #e91e63 0%, #9c27b0 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 600,
            fontSize: 14
          }}>
            {name?.charAt(0)?.toUpperCase()}
          </div>
          <span style={{ fontWeight: 500 }}>{name}</span>
        </div>
      )
    },
    { title: '邮箱', dataIndex: 'email' },
    { 
      title: '角色', 
      dataIndex: 'role',
      render: (role) => (
        <Tag color={role === 'admin' ? 'magenta' : 'blue'}>
          {role === 'admin' ? '管理员' : '用户'}
        </Tag>
      )
    },
    { 
      title: '注册时间', 
      dataIndex: 'createdAt', 
      render: t => new Date(t).toLocaleDateString('zh-CN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    }
  ]

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1f2937', marginBottom: 8 }}>
          仪表盘
        </h1>
        <p style={{ color: '#6b7280' }}>欢迎回来，这是系统概览</p>
      </div>

      <Row gutter={24} style={{ marginBottom: 32 }}>
        <Col span={8}>
          <div className="dashboard-stat">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14 }}>总用户数</span>} 
              value={stats?.totalUsers || 0} 
              prefix={<UserOutlined style={{ marginRight: 8 }} />} 
              valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} 
            />
          </div>
        </Col>
        <Col span={8}>
          <div className="dashboard-stat pink">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14 }}>衣物总数</span>} 
              value={stats?.totalClothes || 0} 
              prefix={<SkinOutlined style={{ marginRight: 8 }} />} 
              valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} 
            />
          </div>
        </Col>
        <Col span={8}>
          <div className="dashboard-stat green">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14 }}>搭配总数</span>} 
              value={stats?.totalOutfits || 0} 
              prefix={<AppstoreOutlined style={{ marginRight: 8 }} />} 
              valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} 
            />
          </div>
        </Col>
      </Row>

      <Card 
        title={
          <span style={{ fontSize: 18, fontWeight: 600 }}>最近注册用户</span>
        }
        style={{ borderRadius: 16 }}
      >
        <Table 
          dataSource={stats?.recentUsers || []} 
          columns={columns} 
          rowKey="_id" 
          pagination={false}
        />
      </Card>
    </div>
  )
}

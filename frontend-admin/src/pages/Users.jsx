import { useEffect, useState } from 'react'
import { Table, Button, Popconfirm, message, Tag, Card } from 'antd'
import { DeleteOutlined, SkinOutlined, AppstoreOutlined } from '@ant-design/icons'
import api from '../api'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchUsers = () => {
    setLoading(true)
    api.get('/users').then(res => {
      // 兼容新旧数据格式
      const data = res.data.users || res.data
      setUsers(Array.isArray(data) ? data : [])
      setLoading(false)
    }).catch(() => {
      setUsers([])
      setLoading(false)
    })
  }

  useEffect(() => { fetchUsers() }, [])

  const handleDelete = async (id) => {
    await api.delete(`/users/${id}`)
    message.success('删除成功')
    fetchUsers()
  }

  const columns = [
    { 
      title: '用户', 
      dataIndex: 'name',
      render: (name, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ 
            width: 44, 
            height: 44, 
            borderRadius: '50%', 
            background: record.role === 'admin' 
              ? 'linear-gradient(135deg, #e91e63 0%, #9c27b0 100%)'
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 600,
            fontSize: 16
          }}>
            {name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: '#1f2937' }}>{name}</div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>{record.email}</div>
          </div>
        </div>
      )
    },
    { 
      title: '角色', 
      dataIndex: 'role', 
      width: 100,
      render: r => (
        <Tag 
          color={r === 'admin' ? 'magenta' : 'blue'}
          style={{ borderRadius: 12, padding: '2px 12px' }}
        >
          {r === 'admin' ? '管理员' : '用户'}
        </Tag>
      )
    },
    { 
      title: '衣物', 
      dataIndex: 'clothesCount',
      width: 100,
      render: count => (
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <SkinOutlined style={{ color: '#e91e63' }} />
          {count || 0}
        </span>
      )
    },
    { 
      title: '搭配', 
      dataIndex: 'outfitsCount',
      width: 100,
      render: count => (
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <AppstoreOutlined style={{ color: '#667eea' }} />
          {count || 0}
        </span>
      )
    },
    { 
      title: '注册时间', 
      dataIndex: 'createdAt', 
      width: 160,
      render: t => t ? new Date(t).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }) : '-'
    },
    {
      title: '操作',
      width: 100,
      render: (_, record) => record.role !== 'admin' && (
        <Popconfirm 
          title="确定删除该用户？" 
          description="删除后将同时删除该用户的所有衣物和搭配数据"
          onConfirm={() => handleDelete(record._id)}
          okText="确定"
          cancelText="取消"
        >
          <Button 
            danger 
            icon={<DeleteOutlined />} 
            size="small"
            style={{ borderRadius: 8 }}
          >
            删除
          </Button>
        </Popconfirm>
      )
    }
  ]

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1f2937', marginBottom: 8 }}>
          用户管理
        </h1>
        <p style={{ color: '#6b7280' }}>管理系统中的所有用户</p>
      </div>

      <Card style={{ borderRadius: 16 }}>
        <Table 
          dataSource={users} 
          columns={columns} 
          rowKey="_id" 
          loading={loading}
          pagination={{
            pageSize: 10,
            showTotal: (total) => `共 ${total} 个用户`
          }}
        />
      </Card>
    </div>
  )
}

import React, { useState, useEffect } from 'react';
import { Table, Button, Popconfirm, message, Space, Checkbox, Select, Input } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { UserModal } from './UserModal';

const url = 'https://6a07236bc83ba8ad9b3e868b.mockapi.io/users';

const UserManagement = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  async function loadUsers() {
    setLoading(true);
    try {
      const result = await fetch(url).then(res => res.json());

      const formattedData = result.map((item) => ({
        key: item.id,
        id: item.id,
        name: item.name,
        email: item.email,
        phone: item.phone,
        company: item.company?.name || item.company || '—',
        status: item.status !== undefined ? item.status : true,
      }));

      setData(formattedData);
    } catch (error) {
      message.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function deleteUser(id) {
    try {
      await fetch(`${url}/${id}`, { method: 'DELETE' });
      setData((prev) => prev.filter((item) => item.id !== id));
      message.success('User deleted successfully!');
    } catch (error) {
      message.error('Failed to delete user');
    }
  }

  async function addUser(user) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });
      const createdUser = await response.json();

      const newUserObj = {
        key: createdUser.id,
        id: createdUser.id,
        ...user,
        status: true,
      };

      setData((prev) => [newUserObj, ...prev]);
      message.success('User added successfully!');
      closeModal();
    } catch (error) {
      message.error('Failed to add user');
    }
  }

  async function updateUser(obj) {
    try {
      await fetch(`${url}/${obj.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(obj),
      });

      setData((prev) =>
        prev.map((item) => (item.id === obj.id ? { ...item, ...obj } : item))
      );
      message.success('User updated successfully!');
      closeModal();
    } catch (error) {
      message.error('Failed to update user');
    }
  }

  async function handleStatusChange(record, checked) {
    setData((prev) =>
      prev.map((item) =>
        item.id === record.id ? { ...item, status: checked } : item
      )
    );

    try {
      await fetch(`${url}/${record.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...record, status: checked }),
      });
    } catch (error) {
      message.error('Failed to update status on server');
    }
  }

  function openAddModal() {
    setEditingUser(null);
    setModalVisible(true);
  }

  function openEditModal(user) {
    setEditingUser(user);
    setModalVisible(true);
  }

  function closeModal() {
    setModalVisible(false);
    setEditingUser(null);
  }

  async function handleSave(values) {
    if (editingUser) {
      await updateUser({ ...editingUser, ...values });
    } else {
      await addUser(values);
    }
  }

  const filteredData = data.filter((item) => {
    const matchesSearch =
      item.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.phone?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.company?.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'online'
        ? item.status === true
        : item.status === false;

    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Company',
      dataIndex: 'company',
      key: 'company',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => (
        <Checkbox
          checked={status}
          onChange={(e) => handleStatusChange(record, e.target.checked)}
        >
          {status ? 'online' : 'offline'}
        </Checkbox>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this user?"
            onConfirm={() => deleteUser(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, background: '#fff', minHeight: '100vh' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#000' }}>User Management</h1>
        
        <Space size="middle" style={{ flexWrap: 'wrap' }}>
          <Input.Search
            placeholder="Search user..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />

          <Select
            defaultValue="all"
            style={{ width: 130 }}
            onChange={(value) => setStatusFilter(value)}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'online', label: 'Online' },
              { value: 'offline', label: 'Offline' },
            ]}
          />

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => openAddModal()}
          >
            Add User
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredData}
        loading={loading}
        pagination={{ pageSize: 5 }}
        rowKey="id"
      />

      <UserModal 
        visible={modalVisible} 
        user={editingUser} 
        onClose={closeModal} 
        onSave={handleSave} 
      />
    </div>
  );
};

export default UserManagement;
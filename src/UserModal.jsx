import { Modal, Form, Input } from 'antd';

export function UserModal({ visible, user, onClose, onSave }) {
  const [form] = Form.useForm();

  const handleOpen = () => {
    if (user) {
      form.setFieldsValue(user);
    } else {
      form.resetFields();
    }
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    onSave(values);
  };

  const title = user ? 'Edit User' : 'Add New User';

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={onClose}
      onOk={handleSave}
      afterOpenChange={handleOpen}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: 'Name required' }]}
        >
          <Input placeholder="John Doe" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Email required' },
            { type: 'email', message: 'Invalid email' }
          ]}
        >
          <Input placeholder="john@example.com" />
        </Form.Item>

        <Form.Item
          name="phone"
          label="Phone"
          rules={[{ required: true, message: 'Phone required' }]}
        >
          <Input placeholder="+1 234 567 890" />
        </Form.Item>

        <Form.Item
          name="company"
          label="Company"
          rules={[{ required: true, message: 'Company required' }]}
        >
          <Input placeholder="Company name" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

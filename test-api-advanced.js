// API高级测试脚本 - 测试用户权限边界情况

const API_BASE = 'http://localhost:3001/api';

// 颜色输出
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// 创建两个测试用户
const user1 = {
  username: 'user1_' + Date.now(),
  email: `user1_${Date.now()}@example.com`,
  password: 'Test@123456'
};

const user2 = {
  username: 'user2_' + Date.now(),
  email: `user2_${Date.now()}@example.com`,
  password: 'Test@123456'
};

let user1Token = null;
let user1Id = null;
let user1ConversationId = null;

let user2Token = null;
let user2Id = null;

// 注册用户
async function registerUser(user) {
  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    const data = await response.json();
    if (response.ok) {
      return { success: true, user: data.user };
    }
    return { success: false, error: data.error };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 登录用户
async function loginUser(user) {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user.username, password: user.password })
    });
    const data = await response.json();
    if (response.ok) {
      return { success: true, token: data.token, userId: data.user.id };
    }
    return { success: false, error: data.error };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 创建对话
async function createConversation(token, title, isGroup = false) {
  try {
    const response = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title, isGroup })
    });
    const data = await response.json();
    if (response.status === 201) {
      return { success: true, conversation: data };
    }
    return { success: false, error: data.error, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 获取对话列表
async function getConversations(token) {
  try {
    const response = await fetch(`${API_BASE}/conversations`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) {
      return { success: true, conversations: data };
    }
    return { success: false, error: data.error, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 获取单个对话
async function getConversationById(token, id) {
  try {
    const response = await fetch(`${API_BASE}/conversations/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) {
      return { success: true, conversation: data };
    }
    return { success: false, error: data.error, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 更新对话
async function updateConversation(token, id, title) {
  try {
    const response = await fetch(`${API_BASE}/conversations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title })
    });
    const data = await response.json();
    if (response.ok) {
      return { success: true, conversation: data };
    }
    return { success: false, error: data.error, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 删除对话
async function deleteConversation(token, id) {
  try {
    const response = await fetch(`${API_BASE}/conversations/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.status === 204 || response.status === 200) {
      return { success: true };
    }
    const data = await response.json();
    return { success: false, error: data.error, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 运行高级测试
async function runAdvancedTests() {
  log('========================================', 'blue');
  log('  开始高级权限测试', 'blue');
  log('========================================', 'blue');

  // 1. 注册两个用户
  log('\n========== 1. 注册两个测试用户 ==========', 'blue');

  log('\n--- 注册用户1 ---', 'yellow');
  const reg1 = await registerUser(user1);
  if (reg1.success) {
    log(`✅ 用户1注册成功，ID: ${reg1.user.id}`, 'green');
  } else {
    log(`❌ 用户1注册失败: ${reg1.error}`, 'red');
    return;
  }

  log('\n--- 注册用户2 ---', 'yellow');
  const reg2 = await registerUser(user2);
  if (reg2.success) {
    log(`✅ 用户2注册成功，ID: ${reg2.user.id}`, 'green');
  } else {
    log(`❌ 用户2注册失败: ${reg2.error}`, 'red');
    return;
  }

  // 2. 登录两个用户
  log('\n========== 2. 登录两个用户 ==========', 'blue');

  log('\n--- 登录用户1 ---', 'yellow');
  const login1 = await loginUser(user1);
  if (login1.success) {
    user1Token = login1.token;
    user1Id = login1.userId;
    log(`✅ 用户1登录成功，ID: ${user1Id}`, 'green');
  } else {
    log(`❌ 用户1登录失败: ${login1.error}`, 'red');
    return;
  }

  log('\n--- 登录用户2 ---', 'yellow');
  const login2 = await loginUser(user2);
  if (login2.success) {
    user2Token = login2.token;
    user2Id = login2.userId;
    log(`✅ 用户2登录成功，ID: ${user2Id}`, 'green');
  } else {
    log(`❌ 用户2登录失败: ${login2.error}`, 'red');
    return;
  }

  // 3. 用户1创建对话
  log('\n========== 3. 用户1创建个人对话 ==========', 'blue');
  const create1 = await createConversation(user1Token, '用户1的私人对话', false);
  if (create1.success) {
    user1ConversationId = create1.conversation.id;
    log(`✅ 用户1创建对话成功，ID: ${user1ConversationId}`, 'green');
  } else {
    log(`❌ 用户1创建对话失败: ${create1.error}`, 'red');
    return;
  }

  // 4. 测试用户2不能访问用户1的对话
  log('\n========== 4. 测试用户2访问用户1的对话 ==========', 'blue');

  log('\n--- 测试4.1: 用户2获取用户1的对话详情 ---', 'yellow');
  const getById = await getConversationById(user2Token, user1ConversationId);
  if (!getById.success && getById.status === 403) {
    log('✅ 用户2无法访问用户1的对话，正确返回403', 'green');
  } else if (getById.success) {
    log('❌ 安全问题: 用户2成功访问了用户1的对话！', 'red');
    log(`   对话标题: ${getById.conversation.title}`, 'red');
  } else {
    log(`⚠️  返回状态: ${getById.status}, 错误: ${getById.error}`, 'yellow');
  }

  log('\n--- 测试4.2: 用户2修改用户1的对话 ---', 'yellow');
  const update = await updateConversation(user2Token, user1ConversationId, '被篡改的标题');
  if (!update.success && update.status === 403) {
    log('✅ 用户2无法修改用户1的对话，正确返回403', 'green');
  } else if (update.success) {
    log('❌ 安全问题: 用户2成功修改了用户1的对话！', 'red');
  } else {
    log(`⚠️  返回状态: ${update.status}, 错误: ${update.error}`, 'yellow');
  }

  log('\n--- 测试4.3: 用户2删除用户1的对话 ---', 'yellow');
  const del = await deleteConversation(user2Token, user1ConversationId);
  if (!del.success && del.status === 403) {
    log('✅ 用户2无法删除用户1的对话，正确返回403', 'green');
  } else if (del.success) {
    log('❌ 安全问题: 用户2成功删除了用户1的对话！', 'red');
  } else {
    log(`⚠️  返回状态: ${del.status}, 错误: ${del.error}`, 'yellow');
  }

  // 5. 测试用户2的对话列表不包含用户1的对话
  log('\n========== 5. 测试用户2的对话列表 ==========', 'blue');
  const getList = await getConversations(user2Token);
  if (getList.success) {
    const hasUser1Conv = getList.conversations.some(c => c.id === user1ConversationId);
    if (!hasUser1Conv) {
      log('✅ 用户2的对话列表中不包含用户1的对话', 'green');
    } else {
      log('❌ 安全问题: 用户2的对话列表中包含用户1的对话！', 'red');
    }
    log(`   用户2的对话数量: ${getList.conversations.length}`, 'green');
  } else {
    log(`❌ 获取用户2对话列表失败: ${getList.error}`, 'red');
  }

  // 6. 测试用户1仍能访问自己的对话
  log('\n========== 6. 验证用户1仍能访问自己的对话 ==========', 'blue');
  const getOwn = await getConversationById(user1Token, user1ConversationId);
  if (getOwn.success) {
    log('✅ 用户1仍能正常访问自己的对话', 'green');
    log(`   对话标题: ${getOwn.conversation.title}`, 'green');
  } else {
    log(`❌ 用户1无法访问自己的对话: ${getOwn.error}`, 'red');
  }

  // 7. 测试无效Token
  log('\n========== 7. 测试无效Token ==========', 'blue');

  log('\n--- 测试7.1: 使用无效Token创建对话 ---', 'yellow');
  const invalidCreate = await createConversation('invalid_token', '测试', false);
  if (!invalidCreate.success && invalidCreate.status === 403) {
    log('✅ 无效Token无法创建对话，正确返回403', 'green');
  } else {
    log(`⚠️  返回状态: ${invalidCreate.status}, 错误: ${invalidCreate.error}`, 'yellow');
  }

  log('\n--- 测试7.2: 使用无效Token获取对话列表 ---', 'yellow');
  const invalidGet = await getConversations('invalid_token');
  if (!invalidGet.success && invalidGet.status === 403) {
    log('✅ 无效Token无法获取对话列表，正确返回403', 'green');
  } else {
    log(`⚠️  返回状态: ${invalidGet.status}, 错误: ${invalidGet.error}`, 'yellow');
  }

  // 8. 测试不存在的对话ID
  log('\n========== 8. 测试不存在的对话ID ==========', 'blue');
  log('\n--- 测试8.1: 获取不存在的对话 ---', 'yellow');
  const getNonExist = await getConversationById(user1Token, 99999);
  if (!getNonExist.success && getNonExist.status === 404) {
    log('✅ 获取不存在的对话正确返回404', 'green');
  } else {
    log(`⚠️  返回状态: ${getNonExist.status}, 错误: ${getNonExist.error}`, 'yellow');
  }

  log('\n--- 测试8.2: 修改不存在的对话 ---', 'yellow');
  const updateNonExist = await updateConversation(user1Token, 99999, '新标题');
  if (!updateNonExist.success && updateNonExist.status === 404) {
    log('✅ 修改不存在的对话正确返回404', 'green');
  } else {
    log(`⚠️  返回状态: ${updateNonExist.status}, 错误: ${updateNonExist.error}`, 'yellow');
  }

  // 9. 清理：用户1删除自己的对话
  log('\n========== 9. 清理测试数据 ==========', 'blue');
  const cleanup = await deleteConversation(user1Token, user1ConversationId);
  if (cleanup.success) {
    log('✅ 用户1成功删除自己的对话', 'green');
  } else {
    log(`⚠️  清理失败: ${cleanup.error}`, 'yellow');
  }

  log('\n========================================', 'blue');
  log('  高级权限测试完成', 'blue');
  log('========================================', 'blue');
}

runAdvancedTests().catch(error => {
  log(`测试过程中发生错误: ${error.message}`, 'red');
  console.error(error);
});

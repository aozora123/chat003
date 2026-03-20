// 测试路由顺序问题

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

// 测试用户凭证
const testUser = {
  username: 'routetest_' + Date.now(),
  email: `routetest_${Date.now()}@example.com`,
  password: 'Test@123456'
};

let authToken = null;

// 注册用户
async function registerUser() {
  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });
    const data = await response.json();
    if (response.ok) return { success: true, user: data.user };
    return { success: false, error: data.error };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 登录用户
async function loginUser() {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: testUser.username, password: testUser.password })
    });
    const data = await response.json();
    if (response.ok) {
      authToken = data.token;
      return { success: true };
    }
    return { success: false, error: data.error };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// 测试获取机器人角色
async function testGetBotRoles() {
  log('\n========== 测试获取机器人角色路由 ==========', 'blue');
  try {
    const response = await fetch(`${API_BASE}/conversations/bots/roles`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    const data = await response.json();

    log(`状态码: ${response.status}`, 'yellow');
    log(`响应: ${JSON.stringify(data, null, 2)}`, 'yellow');

    if (response.ok && Array.isArray(data)) {
      log('✅ 获取机器人角色成功', 'green');
      log(`   角色数量: ${data.length}`, 'green');
      return true;
    } else if (response.status === 400 && data.error && data.error.includes('Validation')) {
      log('❌ 路由顺序问题: /bots/roles 被当作 /:id 处理了！', 'red');
      return false;
    } else {
      log(`⚠️  意外响应`, 'yellow');
      return false;
    }
  } catch (error) {
    log(`❌ 请求异常: ${error.message}`, 'red');
    return false;
  }
}

// 运行测试
async function runTest() {
  log('========================================', 'blue');
  log('  测试路由顺序问题', 'blue');
  log('========================================', 'blue');

  // 注册和登录
  const reg = await registerUser();
  if (!reg.success) {
    log(`注册失败: ${reg.error}`, 'red');
    return;
  }

  const login = await loginUser();
  if (!login.success) {
    log(`登录失败: ${login.error}`, 'red');
    return;
  }

  // 测试机器人角色路由
  const result = await testGetBotRoles();

  log('\n========================================', 'blue');
  if (result) {
    log('  路由顺序正确', 'green');
  } else {
    log('  发现路由顺序问题！', 'red');
  }
  log('========================================', 'blue');
}

runTest().catch(error => {
  log(`测试异常: ${error.message}`, 'red');
});

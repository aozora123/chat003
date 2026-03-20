// API测试脚本 - 测试用户登录后创建个人对话和查看历史对话列表接口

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
  username: 'testuser_' + Date.now(),
  email: `test_${Date.now()}@example.com`,
  password: 'Test@123456'
};

let authToken = null;
let userId = null;
let createdConversationId = null;

// 注册测试用户
async function registerUser() {
  log('\n========== 1. 注册用户 ==========', 'blue');
  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testUser)
    });

    const data = await response.json();

    if (response.ok) {
      log('✅ 用户注册成功', 'green');
      log(`   用户ID: ${data.user.id}`, 'green');
      log(`   用户名: ${data.user.username}`, 'green');
      userId = data.user.id;
      return data;
    } else {
      log(`❌ 用户注册失败: ${data.error || JSON.stringify(data)}`, 'red');
      return null;
    }
  } catch (error) {
    log(`❌ 用户注册异常: ${error.message}`, 'red');
    return null;
  }
}

// 登录测试用户
async function loginUser() {
  log('\n========== 2. 用户登录 ==========', 'blue');
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: testUser.username,
        password: testUser.password
      })
    });

    const data = await response.json();

    if (response.ok) {
      log('✅ 用户登录成功', 'green');
      log(`   Token: ${data.token.substring(0, 30)}...`, 'green');
      authToken = data.token;
      return data;
    } else {
      log(`❌ 用户登录失败: ${data.error || JSON.stringify(data)}`, 'red');
      return null;
    }
  } catch (error) {
    log(`❌ 用户登录异常: ${error.message}`, 'red');
    return null;
  }
}

// 测试创建个人对话
async function testCreateConversation() {
  log('\n========== 3. 测试创建个人对话 ==========', 'blue');

  // 测试3.1: 未登录时创建对话（应该失败）
  log('\n--- 测试3.1: 未登录时创建对话 ---', 'yellow');
  try {
    const response = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: '测试对话',
        isGroup: false
      })
    });

    const data = await response.json();

    if (response.status === 401) {
      log('✅ 未登录时创建对话正确返回401', 'green');
    } else {
      log(`❌ 未登录时创建对话应该返回401，但返回了${response.status}`, 'red');
      log(`   响应: ${JSON.stringify(data)}`, 'red');
    }
  } catch (error) {
    log(`❌ 测试异常: ${error.message}`, 'red');
  }

  // 测试3.2: 登录后创建个人对话
  log('\n--- 测试3.2: 登录后创建个人对话 ---', 'yellow');
  try {
    const response = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        title: '我的个人对话',
        isGroup: false
      })
    });

    const data = await response.json();

    if (response.status === 201) {
      log('✅ 创建个人对话成功', 'green');
      log(`   对话ID: ${data.id}`, 'green');
      log(`   标题: ${data.title}`, 'green');
      log(`   用户ID: ${data.userId}`, 'green');
      log(`   是否群聊: ${data.isGroup}`, 'green');
      createdConversationId = data.id;

      // 验证返回的数据
      if (data.userId !== userId) {
        log(`❌ 对话的userId(${data.userId})与当前用户ID(${userId})不匹配`, 'red');
      }
      if (data.isGroup !== false) {
        log(`❌ 个人对话的isGroup应该为false，但返回了${data.isGroup}`, 'red');
      }
    } else {
      log(`❌ 创建个人对话失败: ${data.error || JSON.stringify(data)}`, 'red');
    }
  } catch (error) {
    log(`❌ 创建个人对话异常: ${error.message}`, 'red');
  }

  // 测试3.3: 创建群聊对话
  log('\n--- 测试3.3: 登录后创建群聊对话 ---', 'yellow');
  try {
    const response = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        title: '我的群聊对话',
        isGroup: true
      })
    });

    const data = await response.json();

    if (response.status === 201) {
      log('✅ 创建群聊对话成功', 'green');
      log(`   对话ID: ${data.id}`, 'green');
      log(`   标题: ${data.title}`, 'green');
      log(`   是否群聊: ${data.isGroup}`, 'green');

      if (data.isGroup !== true) {
        log(`❌ 群聊对话的isGroup应该为true，但返回了${data.isGroup}`, 'red');
      }
    } else {
      log(`❌ 创建群聊对话失败: ${data.error || JSON.stringify(data)}`, 'red');
    }
  } catch (error) {
    log(`❌ 创建群聊对话异常: ${error.message}`, 'red');
  }

  // 测试3.4: 创建对话时缺少标题
  log('\n--- 测试3.4: 创建对话时缺少标题 ---', 'yellow');
  try {
    const response = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        isGroup: false
      })
    });

    const data = await response.json();

    if (response.status === 400) {
      log('✅ 缺少标题时正确返回400', 'green');
      log(`   错误信息: ${data.error}`, 'green');
    } else {
      log(`❌ 缺少标题时应该返回400，但返回了${response.status}`, 'red');
      log(`   响应: ${JSON.stringify(data)}`, 'red');
    }
  } catch (error) {
    log(`❌ 测试异常: ${error.message}`, 'red');
  }

  // 测试3.5: 创建对话时标题为空字符串
  log('\n--- 测试3.5: 创建对话时标题为空字符串 ---', 'yellow');
  try {
    const response = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        title: '',
        isGroup: false
      })
    });

    const data = await response.json();

    if (response.status === 400) {
      log('✅ 标题为空字符串时正确返回400', 'green');
      log(`   错误信息: ${data.error}`, 'green');
    } else {
      log(`❌ 标题为空字符串时应该返回400，但返回了${response.status}`, 'red');
      log(`   响应: ${JSON.stringify(data)}`, 'red');
    }
  } catch (error) {
    log(`❌ 测试异常: ${error.message}`, 'red');
  }
}

// 测试查看历史对话列表
async function testGetConversations() {
  log('\n========== 4. 测试查看历史对话列表 ==========', 'blue');

  // 测试4.1: 未登录时获取对话列表（应该失败）
  log('\n--- 测试4.1: 未登录时获取对话列表 ---', 'yellow');
  try {
    const response = await fetch(`${API_BASE}/conversations`);

    const data = await response.json();

    if (response.status === 401) {
      log('✅ 未登录时获取对话列表正确返回401', 'green');
    } else {
      log(`❌ 未登录时获取对话列表应该返回401，但返回了${response.status}`, 'red');
      log(`   响应: ${JSON.stringify(data)}`, 'red');
    }
  } catch (error) {
    log(`❌ 测试异常: ${error.message}`, 'red');
  }

  // 测试4.2: 登录后获取对话列表
  log('\n--- 测试4.2: 登录后获取对话列表 ---', 'yellow');
  try {
    const response = await fetch(`${API_BASE}/conversations`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      log('✅ 获取对话列表成功', 'green');
      log(`   对话数量: ${data.length}`, 'green');

      // 验证返回的数据结构
      if (Array.isArray(data)) {
        data.forEach((conv, index) => {
          log(`\n   对话[${index + 1}]:`, 'green');
          log(`     ID: ${conv.id}`, 'green');
          log(`     标题: ${conv.title}`, 'green');
          log(`     用户ID: ${conv.userId}`, 'green');
          log(`     是否群聊: ${conv.isGroup}`, 'green');
          log(`     创建时间: ${conv.createdAt}`, 'green');
          log(`     更新时间: ${conv.updatedAt}`, 'green');

          // 验证是否只返回当前用户的对话
          if (conv.userId !== userId) {
            log(`❌ 对话的userId(${conv.userId})与当前用户ID(${userId})不匹配`, 'red');
          }
        });

        // 验证是否包含我们刚创建的对话
        const createdConv = data.find(c => c.id === createdConversationId);
        if (createdConv) {
          log(`\n✅ 刚创建的对话(ID: ${createdConversationId})在列表中`, 'green');
        } else {
          log(`\n❌ 刚创建的对话(ID: ${createdConversationId})不在列表中`, 'red');
        }
      } else {
        log(`❌ 返回的数据不是数组: ${JSON.stringify(data)}`, 'red');
      }
    } else {
      log(`❌ 获取对话列表失败: ${data.error || JSON.stringify(data)}`, 'red');
    }
  } catch (error) {
    log(`❌ 获取对话列表异常: ${error.message}`, 'red');
  }
}

// 运行所有测试
async function runTests() {
  log('========================================', 'blue');
  log('  开始测试个人对话接口', 'blue');
  log('========================================', 'blue');

  // 注册用户
  const registerResult = await registerUser();
  if (!registerResult) {
    log('注册失败，尝试直接登录...', 'yellow');
  }

  // 登录用户
  const loginResult = await loginUser();
  if (!loginResult) {
    log('登录失败，终止测试', 'red');
    return;
  }

  // 测试创建对话
  await testCreateConversation();

  // 测试获取对话列表
  await testGetConversations();

  log('\n========================================', 'blue');
  log('  测试完成', 'blue');
  log('========================================', 'blue');
}

runTests().catch(error => {
  log(`测试过程中发生错误: ${error.message}`, 'red');
  console.error(error);
});

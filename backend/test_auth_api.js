const http = require('http');
const app = require('./server');

function makeRequest(server, options, postData) {
  return new Promise((resolve, reject) => {
    const port = server.address().port;
    const reqOptions = {
      hostname: '127.0.0.1',
      port,
      path: options.path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTestSuite() {
  console.log('--- STARTING SPRINT 1 BACKEND AUTH API VERIFICATION ---');

  const server = app.listen(0); // Random free port
  await new Promise((resolve) => server.on('listening', resolve));

  let token = null;
  const testEmail = `test_guest_${Date.now()}@airbnbclone.in`;
  const initialPassword = 'Password123!';
  const updatedPassword = 'NewSecretPassword456!';

  try {
    // 1. Health check
    console.log('\n[TEST 1] GET /api/health');
    const healthRes = await makeRequest(server, { path: '/api/health' });
    console.log('Status:', healthRes.status);
    console.log('Payload:', healthRes.data);
    if (healthRes.status !== 200 || !healthRes.data.success) {
      throw new Error('Health check failed');
    }
    console.log('✓ Health check passed');

    // 2. Register
    console.log('\n[TEST 2] POST /api/auth/register');
    const regRes = await makeRequest(
      server,
      { path: '/api/auth/register', method: 'POST' },
      {
        first_name: 'Aarav',
        last_name: 'Sharma',
        email: testEmail,
        password: initialPassword,
        phone: `+9198${Math.floor(10000000 + Math.random() * 90000000)}`,
        date_of_birth: '1995-05-15',
        gender: 'male'
      }
    );
    console.log('Status:', regRes.status);
    console.log('Data:', regRes.data);
    if (regRes.status !== 201 || !regRes.data.success || !regRes.data.data.token) {
      throw new Error('User registration failed: ' + JSON.stringify(regRes.data));
    }
    token = regRes.data.data.token;
    console.log('✓ User registered and received JWT token');

    // 3. Duplicate email prevention
    console.log('\n[TEST 3] Duplicate email rejection');
    const dupRes = await makeRequest(
      server,
      { path: '/api/auth/register', method: 'POST' },
      {
        first_name: 'Aarav',
        last_name: 'Duplicate',
        email: testEmail,
        password: initialPassword
      }
    );
    console.log('Status:', dupRes.status);
    console.log('Response:', dupRes.data);
    if (dupRes.status !== 400 || dupRes.data.code !== 'EMAIL_ALREADY_EXISTS') {
      throw new Error('Duplicate email was not rejected correctly');
    }
    console.log('✓ Duplicate registration correctly rejected');

    // 4. Login with valid credentials
    console.log('\n[TEST 4] POST /api/auth/login');
    const loginRes = await makeRequest(
      server,
      { path: '/api/auth/login', method: 'POST' },
      {
        email: testEmail,
        password: initialPassword
      }
    );
    console.log('Status:', loginRes.status);
    console.log('Data:', loginRes.data);
    if (loginRes.status !== 200 || !loginRes.data.success || !loginRes.data.data.token) {
      throw new Error('User login failed');
    }
    token = loginRes.data.data.token;
    console.log('✓ Login successful');

    // 5. Login with invalid password
    console.log('\n[TEST 5] Login with bad password');
    const badLoginRes = await makeRequest(
      server,
      { path: '/api/auth/login', method: 'POST' },
      {
        email: testEmail,
        password: 'wrong_password_xyz'
      }
    );
    console.log('Status:', badLoginRes.status);
    console.log('Response:', badLoginRes.data);
    if (badLoginRes.status !== 401) {
      throw new Error('Bad password was not rejected');
    }
    console.log('✓ Bad password rejected with 401');

    // 6. GET /api/auth/me (Protected)
    console.log('\n[TEST 6] GET /api/auth/me (Protected)');
    const meRes = await makeRequest(server, {
      path: '/api/auth/me',
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Status:', meRes.status);
    console.log('User data:', meRes.data);
    if (meRes.status !== 200 || meRes.data.data.user.email !== testEmail.toLowerCase()) {
      throw new Error('GET /api/auth/me failed');
    }
    console.log('✓ /api/auth/me returned authenticated user data');

    // 7. PUT /api/users/profile (Update info)
    console.log('\n[TEST 7] PUT /api/users/profile');
    const updateProfileRes = await makeRequest(
      server,
      {
        path: '/api/users/profile',
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      },
      {
        first_name: 'Aarav-Updated',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        about: 'Travel enthusiast exploring India and beyond.'
      }
    );
    console.log('Status:', updateProfileRes.status);
    console.log('Updated user:', updateProfileRes.data);
    if (
      updateProfileRes.status !== 200 ||
      updateProfileRes.data.data.user.first_name !== 'Aarav-Updated'
    ) {
      throw new Error('Profile update failed');
    }
    console.log('✓ Profile updated successfully');

    // 8. PUT /api/users/avatar
    console.log('\n[TEST 8] PUT /api/users/avatar');
    const avatarRes = await makeRequest(
      server,
      {
        path: '/api/users/avatar',
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      },
      {
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'
      }
    );
    console.log('Status:', avatarRes.status);
    console.log('Avatar data:', avatarRes.data);
    if (avatarRes.status !== 200) {
      throw new Error('Avatar update failed');
    }
    console.log('✓ Avatar updated successfully');

    // 9. POST /api/users/become-host
    console.log('\n[TEST 9] POST /api/users/become-host');
    const hostRes = await makeRequest(server, {
      path: '/api/users/become-host',
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Status:', hostRes.status);
    console.log('Host data:', hostRes.data);
    if (hostRes.status !== 200 || hostRes.data.data.user.is_host !== 1) {
      throw new Error('Become host failed');
    }
    console.log('✓ User became host successfully');

    // 10. PUT /api/users/password (Change password)
    console.log('\n[TEST 10] PUT /api/users/password');
    const pwdRes = await makeRequest(
      server,
      {
        path: '/api/users/password',
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      },
      {
        current_password: initialPassword,
        new_password: updatedPassword
      }
    );
    console.log('Status:', pwdRes.status);
    console.log('Password response:', pwdRes.data);
    if (pwdRes.status !== 200) {
      throw new Error('Password change failed');
    }
    console.log('✓ Password changed successfully');

    // 11. Login with new password
    console.log('\n[TEST 11] Login with new password');
    const newLoginRes = await makeRequest(
      server,
      { path: '/api/auth/login', method: 'POST' },
      {
        email: testEmail,
        password: updatedPassword
      }
    );
    console.log('Status:', newLoginRes.status);
    if (newLoginRes.status !== 200) {
      throw new Error('Login with updated password failed');
    }
    token = newLoginRes.data.data.token;
    console.log('✓ Login with new password succeeded');

    // 12. DELETE /api/users/account (Soft delete)
    console.log('\n[TEST 12] DELETE /api/users/account (Soft Delete)');
    const deleteRes = await makeRequest(server, {
      path: '/api/users/account',
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Status:', deleteRes.status);
    console.log('Delete response:', deleteRes.data);
    if (deleteRes.status !== 200) {
      throw new Error('Account soft delete failed');
    }
    console.log('✓ Account soft deleted (status_flag = 0)');

    // 13. Verify soft deleted user cannot login
    console.log('\n[TEST 13] Verify soft-deleted user cannot login');
    const postDeleteLogin = await makeRequest(
      server,
      { path: '/api/auth/login', method: 'POST' },
      {
        email: testEmail,
        password: updatedPassword
      }
    );
    console.log('Status:', postDeleteLogin.status);
    console.log('Response:', postDeleteLogin.data);
    if (postDeleteLogin.status !== 401) {
      throw new Error('Soft-deleted user was still able to login');
    }
    console.log('✓ Soft-deleted user rejected from logging in');

    // 14. POST /api/auth/logout
    console.log('\n[TEST 14] POST /api/auth/logout');
    const logoutRes = await makeRequest(server, {
      path: '/api/auth/logout',
      method: 'POST'
    });
    console.log('Status:', logoutRes.status);
    if (logoutRes.status !== 200) {
      throw new Error('Logout failed');
    }
    console.log('✓ Logout successful');

    console.log('\n🎉 ALL 14 SPRINT 1 TESTS PASSED WITH 100% SUCCESS! 🎉');
    server.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Test suite encountered an error:', error);
    server.close();
    process.exit(1);
  }
}

runTestSuite();

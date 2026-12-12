const assert = require('assert');
const app = require('./server');
const pool = require('./config/db');

let server;
const PORT = 5005;
const BASE_URL = `http://localhost:${PORT}/api`;

async function request(url, options = {}) {
  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Connection': 'close',
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runTests() {
  console.log('🧪 Starting Sprint 7 (Reviews, Wishlists & Messaging) API Tests...\n');

  try {
    // 1. Register guest user & login host user
    const guestEmail = `guest_social_${Date.now()}@airbnbclone.in`;
    const regGuest = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        first_name: 'Mira',
        last_name: 'Kapoor',
        email: guestEmail,
        phone: `+9198${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'Password123!'
      })
    });
    assert.strictEqual(regGuest.status, 201);
    const guestToken = regGuest.data.data.token;
    const guestId = regGuest.data.data.user.id;

    // Login sample host (user ID 10)
    const hostLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'rajesh.host@airbnbclone.in',
        password: 'Password123!'
      })
    });
    assert.strictEqual(hostLogin.status, 200);
    const hostToken = hostLogin.data.data.token;
    console.log(`✓ 1. Authenticated guest (${guestId}) and host (ID 10)`);

    // --- REVIEWS TESTS ---
    // 2. Submit a review with all 6 category ratings
    const reviewRes = await request('/reviews', {
      method: 'POST',
      headers: { Authorization: `Bearer ${guestToken}` },
      body: JSON.stringify({
        property_id: 101,
        overall_rating: 4.8,
        cleanliness_rating: 5,
        accuracy_rating: 5,
        communication_rating: 5,
        location_rating: 4,
        check_in_rating: 5,
        value_rating: 5,
        review_text: 'Absolutely enchanting villa in Lonavala! The views and pool were breathtaking.',
        private_feedback: 'Loved everything, thank you Rajesh!'
      })
    });
    assert.strictEqual(reviewRes.status, 201, 'Review submission should return 201');
    const createdReview = reviewRes.data.data.review;
    assert.strictEqual(createdReview.reviewer_first_name, 'Mira');
    assert.strictEqual(createdReview.cleanliness_rating, 5);
    console.log(`✓ 2. POST /api/reviews submitted 6-category review with overall rating 4.8`);

    // 3. Verify property total_reviews & avg_rating update
    const propRes = await request('/properties/101/detail');
    assert.strictEqual(propRes.status, 200);
    assert(propRes.data.data.property.total_reviews >= 3, 'total_reviews should be updated');
    console.log(`✓ 3. Verified property 101 avg_rating (${propRes.data.data.property.avg_rating}) & total_reviews updated`);

    // 4. Host responds to review
    const respondRes = await request(`/reviews/${createdReview.id}/respond`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostToken}` },
      body: JSON.stringify({
        response_text: 'Thank you Mira! It was a pleasure hosting you, welcome back anytime.'
      })
    });
    assert.strictEqual(respondRes.status, 200, 'Host respond should return 200');
    assert(respondRes.data.data.review.host_response.includes('pleasure hosting'));
    console.log(`✓ 4. POST /api/reviews/:id/respond host response recorded`);

    // --- WISHLISTS TESTS ---
    // 5. Create wishlist
    const createWishlistRes = await request('/wishlists', {
      method: 'POST',
      headers: { Authorization: `Bearer ${guestToken}` },
      body: JSON.stringify({
        name: 'Monsoon Getaways',
        privacy: 'private',
        property_id: 101
      })
    });
    assert.strictEqual(createWishlistRes.status, 201);
    const wishlist = createWishlistRes.data.data.wishlist;
    assert.strictEqual(wishlist.name, 'Monsoon Getaways');
    console.log(`✓ 5. POST /api/wishlists created wishlist "${wishlist.name}" with property 101`);

    // 6. Check property saved in wishlist
    const checkRes = await request('/wishlists/check/101', {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(checkRes.status, 200);
    assert.strictEqual(checkRes.data.data.is_saved, true);
    assert(checkRes.data.data.wishlists.length >= 1);
    console.log(`✓ 6. GET /api/wishlists/check/101 verifies property is saved in user wishlist`);

    // 7. Add another property (102 Goa) to wishlist
    const addItemRes = await request(`/wishlists/${wishlist.id}/items`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${guestToken}` },
      body: JSON.stringify({ property_id: 102 })
    });
    assert.strictEqual(addItemRes.status, 200);
    console.log(`✓ 7. POST /api/wishlists/:id/items added second property to wishlist`);

    // 8. Get wishlist with properties
    const getWishlistRes = await request(`/wishlists/${wishlist.id}`, {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(getWishlistRes.status, 200);
    assert.strictEqual(getWishlistRes.data.data.wishlist.properties.length, 2);
    console.log(`✓ 8. GET /api/wishlists/:id returned wishlist with 2 saved properties`);

    // 9. Remove property from wishlist
    const removeRes = await request(`/wishlists/${wishlist.id}/items/102`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(removeRes.status, 200);
    console.log(`✓ 9. DELETE /api/wishlists/:id/items/102 removed property from wishlist`);

    // --- MESSAGING TESTS ---
    // 10. Start conversation (Guest -> Host for Property 101)
    const convRes = await request('/messages/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${guestToken}` },
      body: JSON.stringify({
        property_id: 101,
        host_id: 10,
        initial_message: 'Hi Rajesh, is the heated pool available during December?'
      })
    });
    assert.strictEqual(convRes.status, 200);
    const conversation = convRes.data.data.conversation;
    assert(conversation.id, 'Conversation should have ID');
    console.log(`✓ 10. POST /api/messages/conversations created conversation ID ${conversation.id}`);

    // 11. Host sends reply message
    const sendMsgRes = await request(`/messages/conversations/${conversation.id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostToken}` },
      body: JSON.stringify({
        message_text: 'Yes Mira! The pool is heated to 30°C throughout December.'
      })
    });
    if (sendMsgRes.status !== 201) {
      console.error('sendMsgRes error details:', sendMsgRes.data);
    }
    assert.strictEqual(sendMsgRes.status, 201);
    const replyMsg = sendMsgRes.data.data.message;
    assert.strictEqual(replyMsg.sender_first_name, 'Rajesh');
    console.log(`✓ 11. POST /api/messages/conversations/:id host sent reply message`);

    // 12. Guest checks unread count
    const unreadRes = await request('/messages/unread-count', {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(unreadRes.status, 200);
    assert(unreadRes.data.data.unread_count >= 1, 'Guest should have at least 1 unread message');
    console.log(`✓ 12. GET /api/messages/unread-count verified unread badge count (${unreadRes.data.data.unread_count})`);

    // 13. Guest opens conversation and reads messages
    const getMsgsRes = await request(`/messages/conversations/${conversation.id}`, {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(getMsgsRes.status, 200);
    assert(getMsgsRes.data.data.messages.length >= 2, 'Should have at least 2 messages in conversation');
    console.log(`✓ 13. GET /api/messages/conversations/:id returned ${getMsgsRes.data.data.messages.length} messages and marked as read`);

    // 14. Verify unread count is now 0 after reading
    const unreadAfter = await request('/messages/unread-count', {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(unreadAfter.data.data.unread_count, 0, 'Unread count should be 0 after reading');
    console.log(`✓ 14. Verified unread count reset to 0 after conversation read`);

    console.log('\n🎉 ALL 14 SPRINT 7 SOCIAL & MESSAGING TESTS PASSED!\n');
    if (server.closeAllConnections) {
      server.closeAllConnections();
    }
    server.close(() => {
      process.exit(0);
    });
  } catch (err) {
    console.error('❌ Test failed:', err);
    if (server) {
      if (server.closeAllConnections) server.closeAllConnections();
      server.close();
    }
    process.exit(1);
  }
}

server = app.listen(PORT, () => {
  runTests();
});

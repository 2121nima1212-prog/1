import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Initialize storage buckets and default admin
async function initStorage() {
  const buckets = ['make-ccc97a87-report-cards', 'make-ccc97a87-media'];
  
  for (const bucketName of buckets) {
    const { data: existingBuckets } = await supabase.storage.listBuckets();
    const bucketExists = existingBuckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      await supabase.storage.createBucket(bucketName, { public: false });
      console.log(`Created bucket: ${bucketName}`);
    }
  }

  // Create default admin account
  await createDefaultAdmin();
}

async function createDefaultAdmin() {
  try {
    const adminAccounts = [
      { email: 'admin@gmail.com', password: 'admin12345', name: 'ادمین اول' },
      { email: 'admin1@gmail.com', password: 'admin12345', name: 'ادمین دوم' }
    ];
    
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      console.log('Error listing users:', listError);
      return;
    }
    
    for (const adminAccount of adminAccounts) {
      try {
        const adminExists = users.some(u => u.email === adminAccount.email);
        
        if (!adminExists) {
          console.log(`Creating admin account: ${adminAccount.email}`);
          
          const { data, error } = await supabase.auth.admin.createUser({
            email: adminAccount.email,
            password: adminAccount.password,
            email_confirm: true,
            user_metadata: { name: adminAccount.name }
          });
          
          if (error) {
            console.log(`Error creating ${adminAccount.email}:`, error.message);
            continue;
          }
          
          if (data.user) {
            await kv.set(`users:${data.user.id}`, {
              id: data.user.id,
              email: adminAccount.email,
              name: adminAccount.name,
              role: 'admin',
              isMuted: false,
              createdAt: new Date().toISOString()
            });
            console.log(`✓ Admin account created successfully: ${adminAccount.email}`);
          }
        } else {
          console.log(`Admin account already exists: ${adminAccount.email}`);
          
          // Make sure KV data exists for existing admin
          const existingAdmin = users.find(u => u.email === adminAccount.email);
          if (existingAdmin) {
            const kvData = await kv.get(`users:${existingAdmin.id}`);
            if (!kvData) {
              await kv.set(`users:${existingAdmin.id}`, {
                id: existingAdmin.id,
                email: adminAccount.email,
                name: adminAccount.name,
                role: 'admin',
                isMuted: false,
                createdAt: new Date().toISOString()
              });
              console.log(`✓ KV data created for existing admin: ${adminAccount.email}`);
            }
          }
        }
      } catch (accountError) {
        console.log(`Error processing admin ${adminAccount.email}:`, accountError);
      }
    }
  } catch (error) {
    console.log('Error in createDefaultAdmin:', error);
  }
}

initStorage();

// ===== AUTH ROUTES =====

// Login only (no signup for regular users)
app.post('/make-server-ccc97a87/login', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      console.log(`Login error: ${error.message}`);
      return c.json({ error: 'ایمیل یا رمز عبور اشتباه است' }, 401);
    }
    
    return c.json({ 
      success: true, 
      access_token: data.session.access_token 
    });
  } catch (error) {
    console.log(`Login error: ${error}`);
    return c.json({ error: 'خطا در ورود' }, 500);
  }
});

// Admin creates users
app.post('/make-server-ccc97a87/admin/create-user', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const { email, password, name } = await c.req.json();
    
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true
    });
    
    if (createError) {
      console.log(`Error creating user: ${createError.message}`);
      return c.json({ error: createError.message }, 400);
    }
    
    await kv.set(`users:${newUser.user.id}`, {
      id: newUser.user.id,
      email,
      name,
      role: 'user',
      isMuted: false,
      createdAt: new Date().toISOString()
    });
    
    return c.json({ success: true, user: newUser.user });
  } catch (error) {
    console.log(`Create user error: ${error}`);
    return c.json({ error: 'خطا در ایجاد کاربر' }, 500);
  }
});

// Get current user info
app.get('/make-server-ccc97a87/me', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userInfo = await kv.get(`users:${user.id}`);
    
    return c.json({ 
      user: {
        id: user.id,
        email: user.email,
        ...userInfo
      }
    });
  } catch (error) {
    console.log(`Get user error: ${error}`);
    return c.json({ error: 'خطا در دریافت اطلاعات کاربر' }, 500);
  }
});

// ===== ADMIN - USER MANAGEMENT =====

app.get('/make-server-ccc97a87/admin/users', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const users = await kv.getByPrefix('users:');
    return c.json({ users });
  } catch (error) {
    console.log(`Get users error: ${error}`);
    return c.json({ error: 'خطا در دریافت لیست کاربران' }, 500);
  }
});

app.put('/make-server-ccc97a87/admin/users/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const userId = c.req.param('userId');
    const updates = await c.req.json();
    
    const userInfo = await kv.get(`users:${userId}`);
    if (!userInfo) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    if (updates.email || updates.password) {
      const authUpdates: any = {};
      if (updates.email) authUpdates.email = updates.email;
      if (updates.password) authUpdates.password = updates.password;
      
      await supabase.auth.admin.updateUserById(userId, authUpdates);
    }
    
    const updatedUser = { ...userInfo, ...updates };
    await kv.set(`users:${userId}`, updatedUser);
    
    return c.json({ success: true, user: updatedUser });
  } catch (error) {
    console.log(`Update user error: ${error}`);
    return c.json({ error: 'خطا در بروزرسانی کاربر' }, 500);
  }
});

app.delete('/make-server-ccc97a87/admin/users/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const userId = c.req.param('userId');
    
    await supabase.auth.admin.deleteUser(userId);
    await kv.del(`users:${userId}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete user error: ${error}`);
    return c.json({ error: 'خطا در حذف کاربر' }, 500);
  }
});

// ===== ARTICLES =====

app.get('/make-server-ccc97a87/articles', async (c) => {
  try {
    const type = c.req.query('type');
    
    const allArticles = await kv.getByPrefix('articles:');
    
    let articles = allArticles;
    if (type) {
      articles = allArticles.filter((a: any) => a.type === type);
    }
    
    articles.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    return c.json({ articles });
  } catch (error) {
    console.log(`Get articles error: ${error}`);
    return c.json({ error: 'خطا در دریافت مقالات' }, 500);
  }
});

app.get('/make-server-ccc97a87/articles/:articleId', async (c) => {
  try {
    const articleId = c.req.param('articleId');
    const article = await kv.get(`articles:${articleId}`);
    
    if (!article) {
      return c.json({ error: 'Article not found' }, 404);
    }
    
    return c.json({ article });
  } catch (error) {
    console.log(`Get article error: ${error}`);
    return c.json({ error: 'خطا در دریافت مقاله' }, 500);
  }
});

app.post('/make-server-ccc97a87/articles', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const { title, content, thumbnail, images, type, commentsEnabled } = await c.req.json();
    
    const articleId = crypto.randomUUID();
    const article = {
      id: articleId,
      title,
      content,
      thumbnail,
      images: images || [],
      type: type || 'article',
      commentsEnabled: commentsEnabled !== false,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`articles:${articleId}`, article);
    
    return c.json({ success: true, article });
  } catch (error) {
    console.log(`Create article error: ${error}`);
    return c.json({ error: 'خطا در ایجاد مقاله' }, 500);
  }
});

app.put('/make-server-ccc97a87/articles/:articleId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const articleId = c.req.param('articleId');
    const updates = await c.req.json();
    
    const article = await kv.get(`articles:${articleId}`);
    if (!article) {
      return c.json({ error: 'Article not found' }, 404);
    }
    
    const updatedArticle = { ...article, ...updates };
    await kv.set(`articles:${articleId}`, updatedArticle);
    
    return c.json({ success: true, article: updatedArticle });
  } catch (error) {
    console.log(`Update article error: ${error}`);
    return c.json({ error: 'خطا در بروزرسانی مقاله' }, 500);
  }
});

app.delete('/make-server-ccc97a87/articles/:articleId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const articleId = c.req.param('articleId');
    
    const comments = await kv.getByPrefix(`comments:${articleId}:`);
    for (const comment of comments) {
      await kv.del(`comments:${articleId}:${comment.id}`);
    }
    
    await kv.del(`articles:${articleId}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete article error: ${error}`);
    return c.json({ error: 'خطا در حذف مقاله' }, 500);
  }
});

// ===== COMMENTS =====

app.get('/make-server-ccc97a87/comments/:articleId', async (c) => {
  try {
    const articleId = c.req.param('articleId');
    const comments = await kv.getByPrefix(`comments:${articleId}:`);
    
    comments.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    return c.json({ comments });
  } catch (error) {
    console.log(`Get comments error: ${error}`);
    return c.json({ error: 'خطا در دریافت نظرات' }, 500);
  }
});

app.post('/make-server-ccc97a87/comments/:articleId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userInfo = await kv.get(`users:${user.id}`);
    if (userInfo?.isMuted) {
      return c.json({ error: 'شما از ارسال نظر محروم شده‌اید' }, 403);
    }
    
    const articleId = c.req.param('articleId');
    const { content } = await c.req.json();
    
    const article = await kv.get(`articles:${articleId}`);
    if (!article) {
      return c.json({ error: 'Article not found' }, 404);
    }
    
    if (!article.commentsEnabled) {
      return c.json({ error: 'نظرات برای این مقاله غیرفعال است' }, 403);
    }
    
    const commentId = crypto.randomUUID();
    const comment = {
      id: commentId,
      articleId,
      userId: user.id,
      userName: userInfo?.name || user.email,
      content,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`comments:${articleId}:${commentId}`, comment);
    
    return c.json({ success: true, comment });
  } catch (error) {
    console.log(`Create comment error: ${error}`);
    return c.json({ error: 'خطا در ارسال نظر' }, 500);
  }
});

app.delete('/make-server-ccc97a87/comments/:articleId/:commentId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const articleId = c.req.param('articleId');
    const commentId = c.req.param('commentId');
    
    await kv.del(`comments:${articleId}:${commentId}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete comment error: ${error}`);
    return c.json({ error: 'خطا در حذف نظر' }, 500);
  }
});

// ===== REPORT CARDS =====

app.get('/make-server-ccc97a87/report-cards/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const targetUserId = c.req.param('userId');
    const userInfo = await kv.get(`users:${user.id}`);
    
    if (user.id !== targetUserId && userInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden' }, 403);
    }
    
    const reportCards = await kv.getByPrefix(`reportCards:${targetUserId}:`);
    
    const reportCardsWithUrls = await Promise.all(
      reportCards.map(async (rc: any) => {
        const { data } = await supabase.storage
          .from('make-ccc97a87-report-cards')
          .createSignedUrl(rc.filePath, 3600);
        
        return { ...rc, fileUrl: data?.signedUrl };
      })
    );
    
    return c.json({ reportCards: reportCardsWithUrls });
  } catch (error) {
    console.log(`Get report cards error: ${error}`);
    return c.json({ error: 'خطا در دریافت کارنامه‌ها' }, 500);
  }
});

app.post('/make-server-ccc97a87/report-cards/:userId/upload', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const targetUserId = c.req.param('userId');
    const { fileName, fileData, fileType } = await c.req.json();
    
    const existingCards = await kv.getByPrefix(`reportCards:${targetUserId}:`);
    if (existingCards.length >= 3) {
      return c.json({ error: 'حداکثر 3 کارنامه مجاز است' }, 400);
    }
    
    const cardId = crypto.randomUUID();
    const filePath = `${targetUserId}/${cardId}-${fileName}`;
    
    const base64Data = fileData.split(',')[1];
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    
    const { error: uploadError } = await supabase.storage
      .from('make-ccc97a87-report-cards')
      .upload(filePath, binaryData, {
        contentType: fileType,
        upsert: false
      });
    
    if (uploadError) {
      console.log(`Upload error: ${uploadError.message}`);
      return c.json({ error: 'خطا در آپلود فایل' }, 500);
    }
    
    const reportCard = {
      id: cardId,
      userId: targetUserId,
      fileName,
      filePath,
      fileType,
      uploadedAt: new Date().toISOString()
    };
    
    await kv.set(`reportCards:${targetUserId}:${cardId}`, reportCard);
    
    return c.json({ success: true, reportCard });
  } catch (error) {
    console.log(`Upload report card error: ${error}`);
    return c.json({ error: 'خطا در آپلود کارنامه' }, 500);
  }
});

app.delete('/make-server-ccc97a87/report-cards/:userId/:cardId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const targetUserId = c.req.param('userId');
    const cardId = c.req.param('cardId');
    
    const reportCard = await kv.get(`reportCards:${targetUserId}:${cardId}`);
    if (!reportCard) {
      return c.json({ error: 'Report card not found' }, 404);
    }
    
    await supabase.storage
      .from('make-ccc97a87-report-cards')
      .remove([reportCard.filePath]);
    
    await kv.del(`reportCards:${targetUserId}:${cardId}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete report card error: ${error}`);
    return c.json({ error: 'خطا در حذف کارنامه' }, 500);
  }
});

// ===== REPORTS =====

app.get('/make-server-ccc97a87/reports/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const targetUserId = c.req.param('userId');
    const userInfo = await kv.get(`users:${user.id}`);
    
    if (user.id !== targetUserId && userInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden' }, 403);
    }
    
    const reports = await kv.getByPrefix(`reports:${targetUserId}:`);
    
    reports.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    return c.json({ reports });
  } catch (error) {
    console.log(`Get reports error: ${error}`);
    return c.json({ error: 'خطا در دریافت گزارش‌ها' }, 500);
  }
});

app.post('/make-server-ccc97a87/reports/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const targetUserId = c.req.param('userId');
    const { title, content } = await c.req.json();
    
    const reportId = crypto.randomUUID();
    const report = {
      id: reportId,
      userId: targetUserId,
      title,
      content,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`reports:${targetUserId}:${reportId}`, report);
    
    return c.json({ success: true, report });
  } catch (error) {
    console.log(`Create report error: ${error}`);
    return c.json({ error: 'خطا در ایجاد گزارش' }, 500);
  }
});

app.put('/make-server-ccc97a87/reports/:userId/:reportId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const targetUserId = c.req.param('userId');
    const reportId = c.req.param('reportId');
    const updates = await c.req.json();
    
    const report = await kv.get(`reports:${targetUserId}:${reportId}`);
    if (!report) {
      return c.json({ error: 'Report not found' }, 404);
    }
    
    const updatedReport = { ...report, ...updates };
    await kv.set(`reports:${targetUserId}:${reportId}`, updatedReport);
    
    return c.json({ success: true, report: updatedReport });
  } catch (error) {
    console.log(`Update report error: ${error}`);
    return c.json({ error: 'خطا در بروزرسانی گزارش' }, 500);
  }
});

// ===== QUIZZES =====

app.get('/make-server-ccc97a87/quizzes', async (c) => {
  try {
    const quizzes = await kv.getByPrefix('quizzes:');
    
    quizzes.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    return c.json({ quizzes });
  } catch (error) {
    console.log(`Get quizzes error: ${error}`);
    return c.json({ error: 'خطا در دریافت سنجش‌ها' }, 500);
  }
});

app.get('/make-server-ccc97a87/quizzes/:quizId', async (c) => {
  try {
    const quizId = c.req.param('quizId');
    const quiz = await kv.get(`quizzes:${quizId}`);
    
    if (!quiz) {
      return c.json({ error: 'Quiz not found' }, 404);
    }
    
    return c.json({ quiz });
  } catch (error) {
    console.log(`Get quiz error: ${error}`);
    return c.json({ error: 'خطا در دریافت سنجش' }, 500);
  }
});

app.post('/make-server-ccc97a87/quizzes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const { title, description, questions } = await c.req.json();
    
    const quizId = crypto.randomUUID();
    const quiz = {
      id: quizId,
      title,
      description,
      questions,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`quizzes:${quizId}`, quiz);
    
    return c.json({ success: true, quiz });
  } catch (error) {
    console.log(`Create quiz error: ${error}`);
    return c.json({ error: 'خطا در ایجاد سنجش' }, 500);
  }
});

app.post('/make-server-ccc97a87/quizzes/:quizId/submit', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userInfo = await kv.get(`users:${user.id}`);
    if (userInfo?.isMuted) {
      return c.json({ error: 'شما از شرکت در سنجش‌ها محروم شده‌اید' }, 403);
    }
    
    const quizId = c.req.param('quizId');
    const { answers } = await c.req.json();
    
    const quiz = await kv.get(`quizzes:${quizId}`);
    if (!quiz) {
      return c.json({ error: 'Quiz not found' }, 404);
    }
    
    let score = 0;
    quiz.questions.forEach((q: any, index: number) => {
      if (answers[index] === q.correctAnswer) {
        score++;
      }
    });
    
    const result = {
      userId: user.id,
      quizId,
      answers,
      score,
      totalQuestions: quiz.questions.length,
      completedAt: new Date().toISOString()
    };
    
    await kv.set(`quizResults:${user.id}:${quizId}`, result);
    
    return c.json({ success: true, result });
  } catch (error) {
    console.log(`Submit quiz error: ${error}`);
    return c.json({ error: 'خطا در ثبت پاسخ‌ها' }, 500);
  }
});

app.get('/make-server-ccc97a87/quiz-results/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const targetUserId = c.req.param('userId');
    const userInfo = await kv.get(`users:${user.id}`);
    
    if (user.id !== targetUserId && userInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden' }, 403);
    }
    
    const results = await kv.getByPrefix(`quizResults:${targetUserId}:`);
    
    results.sort((a: any, b: any) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    
    return c.json({ results });
  } catch (error) {
    console.log(`Get quiz results error: ${error}`);
    return c.json({ error: 'خطا در دریافت نتایج' }, 500);
  }
});

// ===== DICTIONARY =====

app.get('/make-server-ccc97a87/dictionary', async (c) => {
  try {
    const search = c.req.query('search');
    
    let words = await kv.getByPrefix('dictionary:');
    
    if (search) {
      const searchLower = search.toLowerCase();
      words = words.filter((w: any) => 
        w.word.toLowerCase().includes(searchLower) ||
        w.definition.toLowerCase().includes(searchLower)
      );
    }
    
    words.sort((a: any, b: any) => a.word.localeCompare(b.word, 'fa'));
    
    return c.json({ words });
  } catch (error) {
    console.log(`Get dictionary error: ${error}`);
    return c.json({ error: 'خطا در دریافت دیکشنری' }, 500);
  }
});

app.post('/make-server-ccc97a87/dictionary', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const { word, definition, example } = await c.req.json();
    
    const wordId = crypto.randomUUID();
    const dictionaryEntry = {
      id: wordId,
      word,
      definition,
      example: example || '',
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`dictionary:${wordId}`, dictionaryEntry);
    
    return c.json({ success: true, word: dictionaryEntry });
  } catch (error) {
    console.log(`Create dictionary entry error: ${error}`);
    return c.json({ error: 'خطا در ایجاد واژه' }, 500);
  }
});

app.put('/make-server-ccc97a87/dictionary/:wordId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const wordId = c.req.param('wordId');
    const updates = await c.req.json();
    
    const entry = await kv.get(`dictionary:${wordId}`);
    if (!entry) {
      return c.json({ error: 'Word not found' }, 404);
    }
    
    const updatedEntry = { ...entry, ...updates };
    await kv.set(`dictionary:${wordId}`, updatedEntry);
    
    return c.json({ success: true, word: updatedEntry });
  } catch (error) {
    console.log(`Update dictionary entry error: ${error}`);
    return c.json({ error: 'خطا در بروزرسانی واژه' }, 500);
  }
});

app.delete('/make-server-ccc97a87/dictionary/:wordId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const wordId = c.req.param('wordId');
    await kv.del(`dictionary:${wordId}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete dictionary entry error: ${error}`);
    return c.json({ error: 'خطا در حذف واژه' }, 500);
  }
});

// ===== CONTACT =====

app.post('/make-server-ccc97a87/contact', async (c) => {
  try {
    const { name, email, message } = await c.req.json();
    
    const contactId = crypto.randomUUID();
    const contact = {
      id: contactId,
      name,
      email,
      message,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`contact:${contactId}`, contact);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Contact form error: ${error}`);
    return c.json({ error: 'خطا در ارسال پیام' }, 500);
  }
});

app.get('/make-server-ccc97a87/contact', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const messages = await kv.getByPrefix('contact:');
    
    messages.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    return c.json({ messages });
  } catch (error) {
    console.log(`Get contact messages error: ${error}`);
    return c.json({ error: 'خطا در دریافت پیام‌ها' }, 500);
  }
});

// ===== MEDIA UPLOAD =====

app.post('/make-server-ccc97a87/upload-media', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const adminInfo = await kv.get(`users:${user.id}`);
    if (adminInfo?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }
    
    const { fileName, fileData, fileType } = await c.req.json();
    
    const mediaId = crypto.randomUUID();
    const filePath = `${mediaId}-${fileName}`;
    
    const base64Data = fileData.split(',')[1];
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    
    const { error: uploadError } = await supabase.storage
      .from('make-ccc97a87-media')
      .upload(filePath, binaryData, {
        contentType: fileType,
        upsert: false
      });
    
    if (uploadError) {
      console.log(`Upload media error: ${uploadError.message}`);
      return c.json({ error: 'خطا در آپلود فایل' }, 500);
    }
    
    const { data } = await supabase.storage
      .from('make-ccc97a87-media')
      .createSignedUrl(filePath, 31536000);
    
    return c.json({ success: true, url: data?.signedUrl });
  } catch (error) {
    console.log(`Upload media error: ${error}`);
    return c.json({ error: 'خطا در آپلود رسانه' }, 500);
  }
});

// ===== SETUP / DEBUG ENDPOINTS =====

// Force recreate admin accounts (for debugging)
app.post('/make-server-ccc97a87/setup-admins', async (c) => {
  try {
    await createDefaultAdmin();
    return c.json({ success: true, message: 'Admin accounts setup completed' });
  } catch (error) {
    console.log(`Setup admins error: ${error}`);
    return c.json({ error: 'خطا در راه‌اندازی ادمین‌ها' }, 500);
  }
});

// Health check
app.get('/make-server-ccc97a87/health', async (c) => {
  try {
    const { data: { users } } = await supabase.auth.admin.listUsers();
    const adminUsers = users.filter(u => u.email === 'admin@gmail.com' || u.email === 'admin1@gmail.com');
    
    return c.json({ 
      success: true, 
      status: 'healthy',
      timestamp: new Date().toISOString(),
      adminAccounts: adminUsers.map(u => ({ email: u.email, id: u.id }))
    });
  } catch (error) {
    console.log(`Health check error: ${error}`);
    return c.json({ error: 'Health check failed' }, 500);
  }
});

Deno.serve(app.fetch);

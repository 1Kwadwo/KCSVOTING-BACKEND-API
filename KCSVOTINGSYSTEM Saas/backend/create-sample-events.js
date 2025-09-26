const { Client } = require('pg');

async function createSampleEvents() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'kcsvoting',
    user: 'harrisonessuakwadwobraimah',
    password: 'Braimah2022'
  });

  try {
    await client.connect();
    console.log('✅ Connected to database');

    // Create a sample institution
    const institutionResult = await client.query(`
      INSERT INTO institutions (id, name, slug, webhook_secret, is_deleted, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO NOTHING
      RETURNING id
    `, [
      '550e8400-e29b-41d4-a716-446655440000',
      'University of Ghana',
      'university-of-ghana',
      'webhook-secret-123',
      false,
      new Date(),
      new Date()
    ]);

    console.log('✅ Institution created/verified');

    // Create sample events
    const events = [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Student Council Election 2024',
        slug: 'student-council-2024',
        description: 'Vote for your next student council representatives',
        startsAt: new Date(),
        endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        isActive: true,
        pricePerVoteCents: 0, // Free voting
        maxVotesPerUser: 1,
        currency: 'GHS'
      },
      {
        id: '223e4567-e89b-12d3-a456-426614174001',
        name: 'Best Lecturer Award',
        slug: 'best-lecturer-2024',
        description: 'Vote for your favorite lecturer this semester',
        startsAt: new Date(),
        endsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        isActive: true,
        pricePerVoteCents: 0,
        maxVotesPerUser: 1,
        currency: 'GHS'
      },
      {
        id: '323e4567-e89b-12d3-a456-426614174002',
        name: 'Campus Food Choice',
        slug: 'campus-food-choice',
        description: 'What should be the new campus cafeteria menu?',
        startsAt: new Date(),
        endsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        isActive: true,
        pricePerVoteCents: 0,
        maxVotesPerUser: 3,
        currency: 'GHS'
      }
    ];

    for (const event of events) {
      // Insert event
      await client.query(`
        INSERT INTO events (id, institution_id, name, slug, starts_at, ends_at, is_active, price_per_vote_cents, max_votes_per_user, currency, is_deleted, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          is_active = EXCLUDED.is_active,
          updated_at = EXCLUDED.updated_at
      `, [
        event.id,
        '550e8400-e29b-41d4-a716-446655440000',
        event.name,
        event.slug,
        event.startsAt,
        event.endsAt,
        event.isActive,
        event.pricePerVoteCents,
        event.maxVotesPerUser,
        event.currency,
        false,
        new Date(),
        new Date()
      ]);

      console.log(`✅ Event created: ${event.name}`);
    }

    // Create categories and candidates for each event
    const eventCandidates = {
      '123e4567-e89b-12d3-a456-426614174000': [
        { name: 'John Doe', description: 'Computer Science Representative' },
        { name: 'Jane Smith', description: 'Business Administration Representative' },
        { name: 'Mike Johnson', description: 'Engineering Representative' }
      ],
      '223e4567-e89b-12d3-a456-426614174001': [
        { name: 'Dr. Sarah Wilson', description: 'Mathematics Department' },
        { name: 'Prof. David Brown', description: 'Computer Science Department' },
        { name: 'Dr. Emily Davis', description: 'Business Department' }
      ],
      '323e4567-e89b-12d3-a456-426614174002': [
        { name: 'Traditional Ghanaian Cuisine', description: 'Jollof rice, banku, fufu' },
        { name: 'International Cuisine', description: 'Pizza, burgers, pasta' },
        { name: 'Healthy Options', description: 'Salads, smoothies, grilled items' },
        { name: 'Fast Food', description: 'Fried chicken, sandwiches, fries' }
      ]
    };

    for (const [eventId, candidates] of Object.entries(eventCandidates)) {
      // Create category
      const categoryId = `${eventId.slice(0, -1)}1`; // Replace last char with 1
      await client.query(`
        INSERT INTO categories (id, event_id, name, is_deleted, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (id) DO NOTHING
      `, [categoryId, eventId, 'Main Category', false, new Date(), new Date()]);

      // Create candidates
      for (let i = 0; i < candidates.length; i++) {
        const candidate = candidates[i];
        const candidateId = `${eventId.slice(0, -1)}${i + 1}`;
        
        await client.query(`
          INSERT INTO candidates (id, category_id, name, photo_url, is_deleted, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            updated_at = EXCLUDED.updated_at
        `, [
          candidateId,
          categoryId,
          candidate.name,
          null,
          false,
          new Date(),
          new Date()
        ]);
      }

      console.log(`✅ Candidates created for event: ${eventId}`);
    }

    console.log('\n🎉 Sample events created successfully!');
    console.log('You can now visit http://localhost:3000/events to see the events');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

createSampleEvents();

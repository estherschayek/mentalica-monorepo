// db-explorer.js - קובץ לבדיקת מה יש ב-DB
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function exploreDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    console.log('🏷️  Connected to database:', db.databaseName);
    console.log('🔗 Connection string points to:', process.env.MONGO_URI.split('@')[1].split('?')[0]);
    
    // קבלת כל הקולקשנים
    const collections = await db.listCollections().toArray();
    console.log('\n📂 Collections found:');
    console.log('='.repeat(50));
    
    for (const collection of collections) {
      const name = collection.name;
      const count = await db.collection(name).countDocuments();
      
      console.log(`📁 ${name}: ${count} documents`);
      
      // הצגת 2 דוגמאות מכל קולקשן
      if (count > 0) {
        const samples = await db.collection(name).find({}).limit(2).toArray();
        console.log('   Sample documents:');
        samples.forEach((doc, index) => {
          console.log(`   ${index + 1}.`, JSON.stringify(doc, null, 2));
        });
        console.log('');
      }
    }
    
  } catch (error) {
    console.error('❌ Error exploring database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Connection closed');
    process.exit(0);
  }
}

exploreDatabase();
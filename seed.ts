import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

// Connect to MongoDB
mongoose
  .connect('mongodb://localhost:27017/scraper-db')
  .then(() => console.log('Connected to MongoDB'))
  .catch(console.error);

// Define schemas with proper typing
const UserSchema = new mongoose.Schema(
  {
    uuid: { type: String, default: uuidv4, unique: true },
    email: { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    password: { type: String, required: true },
  },
  { collection: 'users', timestamps: true },
);

const SiteSchema = new mongoose.Schema(
  {
    uuid: { type: String, default: uuidv4, unique: true },
    name: { type: String, required: true },
    baseUrl: { type: String, required: true },
    reviewUrlTemplate: { type: String },
    driverName: {
      type: String,
      enum: ['trustpilot', 'sitejabber'],
      required: true,
    },
  },
  { collection: 'sites', timestamps: true },
);

const CompanySchema = new mongoose.Schema(
  {
    uuid: { type: String, default: uuidv4, unique: true },
    name: { type: String, required: true },
  },
  { collection: 'companies', timestamps: true },
);

const CompanySiteSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
    companyNameOnSite: { type: String, required: true },
    fullUrl: { type: String, required: true },
  },
  { collection: 'company_sites', timestamps: true },
);

// Create models
const User = mongoose.model('User', UserSchema);
const Site = mongoose.model('Site', SiteSchema);
const Company = mongoose.model('Company', CompanySchema);
const CompanySite = mongoose.model('CompanySite', CompanySiteSchema);

async function seed(): Promise<void> {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Site.deleteMany({});
    await Company.deleteMany({});
    await CompanySite.deleteMany({});

    // Create admin user
    await User.create({
      email: 'admin@scrapper.com',
      firstName: 'Admin',
      lastName: 'Admin',
      password: await bcrypt.hash('admin', 12),
    });
    console.log('Admin created');

    // Create sites
    const trustpilotSite = await Site.create({
      name: 'Trustpilot',
      baseUrl: 'https://www.trustpilot.com',
      reviewUrlTemplate: 'https://www.trustpilot.com/review/',
      driverName: 'trustpilot',
    });
    console.log('Trustpilot site created');

    const sitejabberSite = await Site.create({
      name: 'Sitejabber',
      baseUrl: 'https://www.sitejabber.com',
      reviewUrlTemplate: 'https://www.sitejabber.com/reviews/',
      driverName: 'sitejabber',
    });
    console.log('Sitejabber site created');

    // Create companies
    const cuddlyCompany = await Company.create({
      name: 'Cuddly',
    });
    console.log('Cuddly company created');

    const roverCompany = await Company.create({
      name: 'Rover',
    });
    console.log('Rover company created');

    // Create CompanySites with References (ObjectId)
    const companySites = [
      {
        company: cuddlyCompany._id,
        site: trustpilotSite._id,
        companyNameOnSite: 'cuddly.com',
        fullUrl: 'https://www.trustpilot.com/review/cuddly.com',
      },
      {
        company: cuddlyCompany._id,
        site: sitejabberSite._id,
        companyNameOnSite: 'cuddlytails.com',
        fullUrl: 'https://www.sitejabber.com/reviews/cuddlytails.com',
      },
      {
        company: roverCompany._id,
        site: trustpilotSite._id,
        companyNameOnSite: 'rover.com',
        fullUrl: 'https://www.trustpilot.com/review/rover.com',
      },
      {
        company: roverCompany._id,
        site: sitejabberSite._id,
        companyNameOnSite: 'rover.com',
        fullUrl: 'https://www.sitejabber.com/reviews/rover.com',
      },
    ];

    for (const companySite of companySites) {
      await CompanySite.create(companySite);
      console.log(`CompanySite created: ${companySite.fullUrl}`);
    }

    console.log('\n🎉 Seed completed successfully!');
    console.log(`👤 Created ${await User.countDocuments()} users`);
    console.log(`🌐 Created ${await Site.countDocuments()} sites`);
    console.log(`🏢 Created ${await Company.countDocuments()} companies`);
    console.log(
      `🔗 Created ${await CompanySite.countDocuments()} company-site relations`,
    );

    console.log('\n📋 Test data:');
    console.log('📧 Admin: admin@scrapper.com / admin');
    console.log('🏢 Companies: Cuddly, Rover');
    console.log('🌐 Sites: Trustpilot, Sitejabber');
    console.log('🔗 All companies linked to both sites');
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

seed().catch(console.error);

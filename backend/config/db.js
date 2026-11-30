import mongoose from 'mongoose';
import dns from 'dns';

// Attempt to set custom DNS servers if possible
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // ignore
}

/**
 * Resolve an SRV record using DNS-over-HTTPS as a fallback
 */
const resolveSrvDoH = async (host) => {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(host)}&type=SRV`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`DoH request failed with ${resp.status}`);
  const data = await resp.json();
  if (data.Status !== 0) throw new Error(`DoH DNS error code ${data.Status}`);
  return (data.Answer || []).map((a) => {
    const parts = a.data.split(' ');
    return { name: parts[3].replace(/\.$/, ''), port: parseInt(parts[2], 10) };
  });
};

const buildStandardMongoUri = async (srvUri) => {
  const url = new URL(srvUri);
  const username = url.username ? encodeURIComponent(url.username) : '';
  const password = url.password ? encodeURIComponent(url.password) : '';
  const dbName = url.pathname.replace(/^\/+/, '');
  const userOpts = url.searchParams.toString();
  const host = url.host;

  let srvRecords;
  try {
    srvRecords = await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
  } catch (e) {
    srvRecords = await resolveSrvDoH(`_mongodb._tcp.${host}`);
  }
  const hostPortList = srvRecords.map((r) => `${r.name}:${r.port}`).join(',');

  let txtOpts = '';
  try {
    const txtRecords = await dns.promises.resolveTxt(host);
    txtOpts = txtRecords.flat().join('');
  } catch (e) {
    // optional txt opts
  }

  const optsSet = new Set();
  const add = (str) => {
    if (!str) return;
    str.split('&').forEach((kv) => kv && optsSet.add(kv));
  };
  add(userOpts);
  add(txtOpts);
  if (![...optsSet].some((kv) => kv.startsWith('ssl='))) optsSet.add('ssl=true');
  if (![...optsSet].some((kv) => kv.startsWith('w='))) optsSet.add('w=majority');

  const combinedOpts = [...optsSet].join('&');
  const authPart = username ? `${username}:${password}@` : '';
  const optPart = combinedOpts ? `?${combinedOpts}` : '';
  return `mongodb://${authPart}${hostPortList}/${dbName}${optPart}`;
};

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MongoDB connection failed: MONGODB_URI is not defined.');
    process.exit(1);
  }

  // Attempt direct connection first (standard for modern Node.js and MongoDB driver)
  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
      family: 4,
    });
    console.log(`MongoDB connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (directErr) {
    console.warn(`Direct connection failed (${directErr.message}), trying custom SRV resolver...`);
  }

  // Fallback to manual SRV resolution if direct connect fails
  try {
    let finalUri = mongoUri;
    if (mongoUri.startsWith('mongodb+srv://')) {
      finalUri = await buildStandardMongoUri(mongoUri);
      console.log('Converted SRV URI to standard URI for connection.');
    }
    const conn = await mongoose.connect(finalUri, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    });
    console.log(`MongoDB connected successfully via fallback: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (fallbackErr) {
    console.error(`MongoDB connection failed: ${fallbackErr.message}`);
    process.exit(1);
  }
};

export default connectDB;

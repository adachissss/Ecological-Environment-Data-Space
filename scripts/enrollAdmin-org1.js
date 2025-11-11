'use strict';

const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

async function enrollAdmin() {//注册管理员
  try {
    // Load connection profile
    const ccpPath = path.resolve(__dirname, '..', 'connection-org1.json');
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    // Setup CA client使用ca为admin颁发证书
    const caInfo = ccp.certificateAuthorities['ca.org1.example.com'];
    const caTLSCACerts = caInfo.tlsCACerts.pem;
    const ca = new FabricCAServices(caInfo.url, { trustedRoots: caTLSCACerts, verify: false });

    // Create wallet，创建钱包的路径，存储证书
    const walletPath = path.join(__dirname, '..', 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    // Check if admin already exists//检查管理员是否已经存在
    if (await wallet.get('admin')) {
      console.log('An identity for the admin user "admin" already exists in the wallet');
      return;
    }

    // Enroll admin user,开始注册
    const enrollment = await ca.enroll({ enrollmentID: 'admin', enrollmentSecret: 'adminpw' });
    const identity = {
      credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
      mspId: 'Org1MSP',
      type: 'X.509',
    };
    await wallet.put('admin', identity);
    console.log('Successfully enrolled admin user and imported into the wallet');
  } catch (error) {
    console.error(`Failed to enroll admin user: ${error}`);
  }
}

enrollAdmin();

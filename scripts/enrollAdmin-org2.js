'use strict';

const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

async function enrollAdmin() {
  try {
    // 加载 Org2 的连接配置文件 
    const ccpPath = path.resolve(__dirname, '..', 'connection-org2.json'); // 注意是 org2 的连接文件
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    // 获取 Org2 CA 的信息
    const caInfo = ccp.certificateAuthorities['ca.org2.example.com']; // 注意是 org2 的 CA 名
    const caTLSCACerts = caInfo.tlsCACerts.pem;
    const ca = new FabricCAServices(caInfo.url, { trustedRoots: caTLSCACerts, verify: false });

    // 设置钱包路径
    const walletPath = path.join(__dirname, '..', 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    // 检查 Org2 管理员是否已存在
    if (await wallet.get('org2admin')) {
      console.log('An identity for the admin user "org2admin" already exists in the wallet');
      return;
    }

    // Enroll org2 管理员
    const enrollment = await ca.enroll({ enrollmentID: 'admin', enrollmentSecret: 'adminpw' });

    // 设置 Org2 的 MSP
    const identity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes(),
      },
      mspId: 'Org2MSP', // 注意修改为 Org2MSP
      type: 'X.509',
    };

    // 将 org2admin 的身份写入钱包
    await wallet.put('org2admin', identity);
    console.log(' Successfully enrolled org2 admin and imported into the wallet');
  } catch (error) {
    console.error(`Failed to enroll org2 admin: ${error}`);
  }
}

enrollAdmin();

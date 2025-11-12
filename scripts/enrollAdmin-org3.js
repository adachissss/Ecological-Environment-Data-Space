'use strict';

const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

async function enrollAdmin() {
  try {
    // 加载 Org3 的连接配置文件
    const ccpPath = path.resolve(__dirname, '..', 'connection-org3.json'); // 注意这里是 org3
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    // 获取 Org3 CA 的信息
    const caInfo = ccp.certificateAuthorities['ca.org3.example.com']; // Org3 的 CA 名称
    const caTLSCACerts = caInfo.tlsCACerts.pem;
    const ca = new FabricCAServices(caInfo.url, { trustedRoots: caTLSCACerts, verify: false });

    // 设置钱包路径
    const walletPath = path.join(__dirname, '..', 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    // 检查 Org3 管理员是否已存在
    if (await wallet.get('org3admin')) {
      console.log('An identity for the admin user "org3admin" already exists in the wallet');
      return;
    }

    // Enroll Org3 管理员（使用 CA 默认的 admin 用户名和密码）
    const enrollment = await ca.enroll({ enrollmentID: 'admin', enrollmentSecret: 'adminpw' });

    // 设置 Org3 的 MSP
    const identity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes(),
      },
      mspId: 'Org3MSP',
      type: 'X.509',
    };

    // 将 org3admin 的身份写入钱包
    await wallet.put('org3admin', identity);
    console.log('Successfully enrolled org3 admin and imported into the wallet');
  } catch (error) {
    console.error(`Failed to enroll org3 admin: ${error}`);
  }
}

enrollAdmin();

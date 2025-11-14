const { Gateway, Wallets } = require("fabric-network");
const FabricCAServices = require("fabric-ca-client");
const fs = require("fs");
const path = require("path");
//根据身份连接网络
async function connectToNetwork(userId = "appUser", org = "org1") {
  try {
    const ccpPath = path.resolve(
      __dirname,
      `./fabric/connection-profile/connection-${org}.json`
    );
    const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));

    const walletPath = path.join(__dirname, "wallet");
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    if (!(await wallet.get(userId))) {
      throw new Error(`用户 ${userId} 未在Fabric中注册`);
    }

    const gateway = new Gateway(); //创建gateway对象
    await gateway.connect(ccp, {
      wallet,
      identity: userId,
      discovery: { enabled: true, asLocalhost: false },
    });

    const network = await gateway.getNetwork("ecochannel");
    const contract = network.getContract("ecodata");

    return { contract, gateway };
  } catch (error) {
    console.error(`连接到网络失败: ${error}`);
    throw error;
  }
}

//组织注册身份为org1
async function registerUserOrg1(userId, ccp, wallet) {
  try {
    const caInfo = ccp.certificateAuthorities["ca.org1.example.com"]; //ca信息
    const caTLSCACerts = caInfo.tlsCACerts.pem; //catls
    const ca = new FabricCAServices(caInfo.url, {
      //ca对象
      trustedRoots: caTLSCACerts,
      verify: false,
    });

    // 关键修改：正确获取admin用户对象
    const adminIdentity = await wallet.get("admin");
    if (!adminIdentity) {
      throw new Error("Admin identity not found in wallet");
    }

    // 创建provider并获取User对象
    const provider = wallet
      .getProviderRegistry()
      .getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, "admin");

    const secret = await ca.register(
      {
        affiliation: "org1.department1",
        enrollmentID: userId,
        role: "client",
      },
      adminUser
    );

    const enrollment = await ca.enroll({
      enrollmentID: userId,
      enrollmentSecret: secret,
    });

    const userIdentity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes(),
      },
      mspId: "Org1MSP",
      type: "X.509",
    };

    await wallet.put(userId, userIdentity);
    console.log(`用户 ${userId} 注册成功`);
    return { userId, secret };
  } catch (error) {
    console.error(`注册用户 ${userId} 失败:`, error);
    throw error;
  }
}
//组织二注册，身份为org2
async function registerUserOrg2(userId, ccp, wallet) {
  try {
    const caInfo = ccp.certificateAuthorities["ca.org2.example.com"];
    const caTLSCACerts = caInfo.tlsCACerts.pem;
    const ca = new FabricCAServices(caInfo.url, {
      trustedRoots: caTLSCACerts,
      verify: false,
    });

    // 关键修改：正确获取admin用户对象
    const adminIdentity = await wallet.get("org2admin");
    if (!adminIdentity) {
      throw new Error("Admin identity not found in wallet");
    }

    // 创建provider并获取User对象
    const provider = wallet
      .getProviderRegistry()
      .getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, "org2admin");

    // 注册 org2 的用户
    const secret = await ca.register(
      {
        affiliation: "org2.department1",
        enrollmentID: userId,
        role: "client",
      },
      adminUser
    );

    // 为 org2 用户生成证书
    const enrollment = await ca.enroll({
      enrollmentID: userId,
      enrollmentSecret: secret,
    });

    // 存储 org2 用户的身份信息
    const userIdentity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes(),
      },
      mspId: "Org2MSP", // 修改为 org2 的 MSP ID
      type: "X.509",
    };

    await wallet.put(userId, userIdentity);
    console.log(`用户 ${userId} 注册成功`);
    return { userId, secret };
  } catch (error) {
    console.error(`注册用户 ${userId} 失败:`, error);
    throw error;
  }
}
//组织三注册，身份为org3
async function registerUserOrg3(userId, ccp, wallet) {
  try {
    const caInfo = ccp.certificateAuthorities["ca.org3.example.com"];
    const caTLSCACerts = caInfo.tlsCACerts.pem;
    const ca = new FabricCAServices(caInfo.url, {
      trustedRoots: caTLSCACerts,
      verify: false,
    });

    // 关键修改：正确获取admin用户对象
    const adminIdentity = await wallet.get("org3admin");
    if (!adminIdentity) {
      throw new Error("Admin identity not found in wallet");
    }

    // 创建provider并获取User对象
    const provider = wallet
      .getProviderRegistry()
      .getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, "org3admin");

    // 注册 org3 的用户
    const secret = await ca.register(
      {
        affiliation: "org3.department1",
        enrollmentID: userId,
        role: "client",
      },
      adminUser
    );

    // 为 org3 用户生成证书
    const enrollment = await ca.enroll({
      enrollmentID: userId,
      enrollmentSecret: secret,
    });

    // 存储 org3 用户的身份信息
    const userIdentity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes(),
      },
      mspId: "Org3MSP", // 修改为 org3 的 MSP ID
      type: "X.509",
    };

    await wallet.put(userId, userIdentity);
    console.log(`用户 ${userId} 注册成功`);
    return { userId, secret };
  } catch (error) {
    console.error(`注册用户 ${userId} 失败:`, error);
    throw error;
  }
}

module.exports = {
  connectToNetwork,
  registerUserOrg1,
  registerUserOrg2,
  registerUserOrg3,
};

// Test de carga de billetera
require('dotenv').config();
const { Connection, Keypair, PublicKey } = require('@solana/web3.js');
const bs58 = require('bs58');

async function testWalletLoad() {
    try {
        console.log('\n🔍 === TEST DE CARGA DE BILLETERA ===\n');
        
        // Verificar que existe la clave privada
        const privateKey = process.env.MAIN_WALLET_PRIVATE_KEY;
        if (!privateKey || privateKey === 'PONDRA_TU_CLAVE_PRIVADA_AQUI_EN_BASE58') {
            console.error('❌ Error: MAIN_WALLET_PRIVATE_KEY no está configurada en .env');
            return;
        }
        
        console.log('✅ Clave privada encontrada en .env');
        console.log(`   Longitud: ${privateKey.length} caracteres`);
        
        // Intentar crear el Keypair desde la clave privada
        let wallet;
        try {
            const decodedKey = bs58.decode(privateKey);
            wallet = Keypair.fromSecretKey(decodedKey);
            console.log('✅ Keypair creado exitosamente');
        } catch (error) {
            console.error('❌ Error al decodificar la clave privada:', error.message);
            return;
        }
        
        // Mostrar la dirección pública
        const publicKey = wallet.publicKey.toString();
        console.log(`\n📍 Dirección pública: ${publicKey}`);
        
        // Conectar a la red y verificar balance
        const rpcUrl = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
        console.log(`\n🌐 Conectando a: ${rpcUrl}`);
        
        const connection = new Connection(rpcUrl, 'confirmed');
        
        console.log('⏳ Consultando balance...');
        const balance = await connection.getBalance(wallet.publicKey);
        const balanceSOL = balance / 1e9;
        
        console.log(`\n💰 Balance: ${balanceSOL.toFixed(9)} SOL (${balance} lamports)`);
        
        if (balance === 0) {
            console.log('\n⚠️  ADVERTENCIA: La billetera tiene 0 SOL');
            console.log('   Necesitas fondear esta billetera para operar');
        } else {
            console.log('\n✅ Billetera fondeada y lista para operar');
        }
        
        // Verificar info de la cuenta
        const accountInfo = await connection.getAccountInfo(wallet.publicKey);
        if (accountInfo) {
            console.log(`\n📊 Info de cuenta:`);
            console.log(`   - Owner: ${accountInfo.owner.toString()}`);
            console.log(`   - Executable: ${accountInfo.executable}`);
            console.log(`   - Lamports: ${accountInfo.lamports}`);
        }
        
        console.log('\n✅ === TEST COMPLETADO EXITOSAMENTE ===\n');
        
    } catch (error) {
        console.error('\n❌ Error durante el test:', error.message);
        console.error(error);
    }
}

testWalletLoad();

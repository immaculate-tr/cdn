# Oracle Cloud Always Free kurulumu
1. cloud.oracle.com üzerinde Always Free hesap açın (telefon ve kredi kartı doğrulaması ister).
2. Compute > Create instance: Ubuntu 24.04, shape VM.Standard.A1.Flex, 2 OCPU, 12 GB. SSH anahtarını indirin.
3. SSH ile bağlanın, zip'i sunucuya yükleyip `unzip boardblog-oracle.zip -d ses && cd ses && bash kur.sh`
4. Açılan Cloudflare bağlantısında boardblog.net alanını onaylayın.
Gelen bağlantı için port açmanız gerekmez. Kayıtlar: `journalctl -u ses -f`

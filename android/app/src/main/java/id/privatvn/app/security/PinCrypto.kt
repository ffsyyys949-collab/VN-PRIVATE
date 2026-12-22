package id.privatvn.app.security

import java.security.MessageDigest
import java.security.SecureRandom

object PinCrypto {
    private val secureRandom = SecureRandom()

    fun generateSaltHex(byteLength: Int = 16): String {
        val salt = ByteArray(byteLength)
        secureRandom.nextBytes(salt)
        return salt.toHex()
    }

    fun hashPin(pin: String, saltHex: String): String {
        val digest = MessageDigest.getInstance("SHA-256")
        val input = "$saltHex:$pin".toByteArray(Charsets.UTF_8)
        return digest.digest(input).toHex()
    }

    fun verifyPin(candidatePin: String, storedHashHex: String, storedSaltHex: String): Boolean {
        val candidateHash = hashPin(candidatePin, storedSaltHex)
        return MessageDigest.isEqual(
            candidateHash.toByteArray(Charsets.UTF_8),
            storedHashHex.toByteArray(Charsets.UTF_8)
        )
    }

    private fun ByteArray.toHex(): String =
        joinToString(separator = "") { "%02x".format(it) }
}

package id.privatvn.app.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "hidden_apps")
data class HiddenAppEntity(
    @PrimaryKey val packageName: String,
    val appName: String,
    val addedAt: Long = System.currentTimeMillis()
)

@Dao
interface HiddenAppDao {
    @Query("SELECT * FROM hidden_apps ORDER BY addedAt DESC")
    fun observeAll(): Flow<List<HiddenAppEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(apps: List<HiddenAppEntity>)

    @Query("DELETE FROM hidden_apps WHERE packageName = :packageName")
    suspend fun deleteByPackage(packageName: String)

    @Query("DELETE FROM hidden_apps")
    suspend fun deleteAll()
}

@Database(entities = [HiddenAppEntity::class], version = 1, exportSchema = false)
abstract class HiddenAppDatabase : RoomDatabase() {
    abstract fun hiddenAppDao(): HiddenAppDao

    companion object {
        @Volatile
        private var INSTANCE: HiddenAppDatabase? = null

        fun getInstance(context: Context): HiddenAppDatabase =
            INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    HiddenAppDatabase::class.java,
                    "privat_vn_vault.db"
                ).build().also { INSTANCE = it }
            }
    }
}

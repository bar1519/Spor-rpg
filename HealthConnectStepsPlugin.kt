package com.baris.bossavi

import androidx.activity.result.ActivityResultLauncher
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

@CapacitorPlugin(name = "HealthConnectSteps")
class HealthConnectStepsPlugin : Plugin() {

    private val permissions = setOf(
        HealthPermission.getReadPermission(StepsRecord::class)
    )
    private var pendingCall: PluginCall? = null
    private lateinit var permissionLauncher: ActivityResultLauncher<Set<String>>

    override fun load() {
        super.load()
        permissionLauncher = activity.registerForActivityResult(
            PermissionController.createRequestPermissionResultContract()
        ) { granted ->
            val call = pendingCall ?: return@registerForActivityResult
            pendingCall = null
            if (granted.containsAll(permissions)) {
                readTodayStepsInternal(call)
            } else {
                call.reject("Health Connect adım izni verilmedi.")
            }
        }
    }

    @PluginMethod
    fun getTodaySteps(call: PluginCall) {
        val status = HealthConnectClient.getSdkStatus(context)
        if (status != HealthConnectClient.SDK_AVAILABLE) {
            call.reject("Health Connect bu cihazda kullanılamıyor (Kod: $status).")
            return
        }

        val client = HealthConnectClient.getOrCreate(context)
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val granted = client.permissionController.getGrantedPermissions()
                if (granted.containsAll(permissions)) {
                    readTodayStepsInternal(call)
                } else {
                    pendingCall = call
                    activity.runOnUiThread {
                        permissionLauncher.launch(permissions)
                    }
                }
            } catch (e: Exception) {
                call.reject("İzin kontrol hatası: ${e.localizedMessage}")
            }
        }
    }

    private fun readTodayStepsInternal(call: PluginCall) {
        val client = HealthConnectClient.getOrCreate(context)
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val startOfDay = LocalDate.now()
                    .atStartOfDay(ZoneId.systemDefault())
                    .toInstant()
                val now = Instant.now()

                val response = client.aggregate(
                    AggregateRequest(
                        metrics = setOf(StepsRecord.COUNT_TOTAL),
                        timeRangeFilter = TimeRangeFilter.between(startOfDay, now)
                    )
                )
                val totalSteps = response[StepsRecord.COUNT_TOTAL] ?: 0L
                val ret = JSObject()
                ret.put("steps", totalSteps)
                call.resolve(ret)
            } catch (e: Exception) {
                call.reject("Adım okuma hatası: ${e.localizedMessage}")
            }
        }
    }
}

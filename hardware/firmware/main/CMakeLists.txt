# Drivers lot_display/lot_sensors/lot_camera/lot_api/lot_power land in session S1.
idf_component_register(
  SRCS "main.c" "lot_capsule.c" "lot_deflate_esp.c"
  INCLUDE_DIRS "."
  REQUIRES esp_wifi esp_http_client nvs_flash esp_timer driver esp_rom
)

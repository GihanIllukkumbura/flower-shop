$headers = @{
    apikey = "sb_publishable_ZuPLiQctLl0Yn_WvkhEGEw_SZlgNf77"
    Authorization = "Bearer <_REDACTED>"
}
$body = '{"email":"schema_test@test.com","name":"Test"}'
Invoke-RestMethod -Uri "https://hwlggohnlowtyohgcijg.supabase.co/rest/v1/users" -Method POST -Headers $headers -Body $body -ContentType "application/json; charset=utf-8" | ConvertTo-Json -Depth 5

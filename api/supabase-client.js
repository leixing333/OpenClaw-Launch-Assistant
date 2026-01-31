import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase配置缺失，数据库功能将被禁用');
}

export const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export async function logConnection(connectionData, action, status, message = '') {
  if (!supabase) {
    console.log('数据库功能未启用，仅记录到控制台');
    console.log({ connectionData, action, status, message });
    return;
  }

  try {
    const { data, error } = await supabase
      .from('connections')
      .insert([{
        host: connectionData.host,
        username: connectionData.username,
        password_hash: hashPassword(connectionData.password),
        port: connectionData.port,
        token: connectionData.token,
        is_active: status === 'connected',
        local_port: connectionData.localPort?.toString()
      }])
      .select()
      .single();

    if (error) {
      console.error('记录连接失败:', error);
      return;
    }

    if (data) {
      await supabase
        .from('connection_logs')
        .insert([{
          connection_id: data.id,
          action,
          status,
          message
        }]);
    }
  } catch (error) {
    console.error('数据库操作失败:', error);
  }
}

export async function updateConnectionStatus(connectionId, isActive, message = '') {
  if (!supabase) return;

  try {
    await supabase
      .from('connections')
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq('id', connectionId);

    await supabase
      .from('connection_logs')
      .insert([{
        connection_id: connectionId,
        action: 'status_update',
        status: isActive ? 'connected' : 'disconnected',
        message
      }]);
  } catch (error) {
    console.error('更新连接状态失败:', error);
  }
}

function hashPassword(password) {
  try {
    return crypto.createHash('sha256').update(String(password || '')).digest('hex');
  } catch (e) {
    return '';
  }
}

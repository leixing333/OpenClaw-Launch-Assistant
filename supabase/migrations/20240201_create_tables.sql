-- 创建连接表
CREATE TABLE connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host VARCHAR(255) NOT NULL,
    username VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    port INTEGER DEFAULT 22,
    token VARCHAR(500),
    is_active BOOLEAN DEFAULT false,
    local_port VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建连接日志表
CREATE TABLE connection_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    connection_id UUID REFERENCES connections(id),
    action VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_connections_active ON connections(is_active);
CREATE INDEX idx_connections_host ON connections(host);
CREATE INDEX idx_connection_logs_connection_id ON connection_logs(connection_id);
CREATE INDEX idx_connection_logs_created_at ON connection_logs(created_at DESC);

-- 设置权限
GRANT ALL PRIVILEGES ON connections TO authenticated;
GRANT ALL PRIVILEGES ON connection_logs TO authenticated;
GRANT SELECT ON connections TO anon;
GRANT SELECT ON connection_logs TO anon;
/**
 * Health Monitoring API Endpoint
 * Provides basic system health information
 */

import { NextRequest, NextResponse } from 'next/server';
import { monitoringService } from '../../../../../services/monitoring-service';
import { errorHandler } from '../../../../../services/error-handler-service';
import { gracefulDegradation } from '../../../../../services/graceful-degradation-service';

interface HealthResponse {
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  timestamp: number;
  uptime: number;
  services: {
    database: 'up' | 'down' | 'degraded';
    redis: 'up' | 'down' | 'degraded';
    email: 'up' | 'down' | 'degraded';
  };
  metrics: {
    email: {
      totalSent: number;
      successRate: number;
      averageDeliveryTime: number;
    };
    system: {
      uptime: number;
      memoryUsage: number;
      cpuUsage: number;
    };
  };
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Get system health from monitoring service
    const systemHealth = await monitoringService.getSystemHealth();
    
    // Get degradation status
    const degradationStatus = gracefulDegradation.getDegradationSummary();
    
    // Map system health status to API response format
    let status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
    switch (systemHealth.status) {
      case 'healthy':
        status = 'HEALTHY';
        break;
      case 'degraded':
        status = 'DEGRADED';
        break;
      case 'unhealthy':
        status = 'UNHEALTHY';
        break;
      default:
        status = 'HEALTHY';
    }

    const response: HealthResponse = {
      status,
      timestamp: Date.now(),
      uptime: monitoringService.getUptime(),
      services: systemHealth.services,
      metrics: systemHealth.metrics
    };

    const responseTime = Date.now() - startTime;
    
    // Record performance
    monitoringService.recordPerformance('health-check', responseTime, true);

    return NextResponse.json(response, { 
      status: 200,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'X-Response-Time': `${responseTime}ms`
      }
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    // Record failed performance
    monitoringService.recordPerformance('health-check', responseTime, false);
    
    // Handle error
    const errorResponse = errorHandler.handleApiError(error as Error, {
      endpoint: '/api/v1/health',
      method: 'GET'
    });

    return NextResponse.json(errorResponse.body, { 
      status: errorResponse.status,
      headers: {
        'X-Response-Time': `${responseTime}ms`
      }
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, service } = body;

    switch (action) {
      case 'reset-circuit-breaker':
        if (service) {
          errorHandler.resetCircuitBreaker(service);
          return NextResponse.json({ 
            success: true, 
            message: `Circuit breaker reset for ${service}` 
          });
        }
        break;
        
      case 'acknowledge-alert':
        const { alertId } = body;
        if (alertId) {
          monitoringService.acknowledgeAlert(alertId);
          return NextResponse.json({ 
            success: true, 
            message: `Alert ${alertId} acknowledged` 
          });
        }
        break;
        
      default:
        return NextResponse.json({ 
          success: false, 
          message: 'Unknown action' 
        }, { status: 400 });
    }

    return NextResponse.json({ 
      success: false, 
      message: 'Invalid request parameters' 
    }, { status: 400 });

  } catch (error) {
    const errorResponse = errorHandler.handleApiError(error as Error, {
      endpoint: '/api/v1/health',
      method: 'POST'
    });

    return NextResponse.json(errorResponse.body, { 
      status: errorResponse.status 
    });
  }
}
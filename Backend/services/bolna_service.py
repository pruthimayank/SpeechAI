"""
Bolna AI Service Layer
Handles all communication with Bolna.ai API
"""

import requests
import os
import urllib3
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta

# Disable SSL warnings for development
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)


class BolnaService:
    """Service class for interacting with Bolna.ai API"""
    
    BASE_URL = "https://api.bolna.ai"
    
    def __init__(self, api_key: Optional[str] = None):
        """
        Initialize Bolna service
        
        Args:
            api_key: Bolna API key. If not provided, reads from environment.
        """
        self.api_key = api_key or os.getenv('BOLNA_API_KEY')
        if not self.api_key:
            raise ValueError("BOLNA_API_KEY not found in environment variables")
        
        self.headers = {
            'Authorization': f'Bearer {self.api_key}',
            'Content-Type': 'application/json'
        }
    
    def _make_request(self, method: str, endpoint: str, **kwargs) -> Dict:
        """
        Make HTTP request to Bolna API
        
        Args:
            method: HTTP method (GET, POST, etc.)
            endpoint: API endpoint (e.g., '/v2/agent/all')
            **kwargs: Additional arguments for requests
        
        Returns:
            Response JSON as dict
        
        Raises:
            Exception: If request fails
        """
        url = f"{self.BASE_URL}{endpoint}"
        
        try:
            response = requests.request(
                method=method,
                url=url,
                headers=self.headers,
                timeout=30,
                verify=False,  # Disable SSL verification for development
                **kwargs
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.HTTPError as e:
            error_msg = f"Bolna API error: {e.response.status_code}"
            try:
                error_data = e.response.json()
                error_msg += f" - {error_data.get('message', str(error_data))}"
            except:
                error_msg += f" - {e.response.text}"
            raise Exception(error_msg)
        except requests.exceptions.RequestException as e:
            raise Exception(f"Bolna API request failed: {str(e)}")
    
    # ============ AGENT ENDPOINTS ============
    
    def list_agents(self) -> List[Dict]:
        """
        Get all agents (V2 API)
        
        Returns:
            List of agent dictionaries
        """
        data = self._make_request('GET', '/v2/agent/all')
        # V2 API returns list directly, not wrapped in 'agents' key
        return data if isinstance(data, list) else data.get('agents', [])
    
    def get_agent(self, agent_id: str) -> Dict:
        """
        Get specific agent by ID (V2 API)
        
        Args:
            agent_id: Agent UUID
        
        Returns:
            Agent dictionary
        """
        data = self._make_request('GET', f'/v2/agent/{agent_id}')
        # V2 API returns agent object directly
        return data if isinstance(data, dict) else data.get('agent', {})
    
    def list_agents_v1(self) -> List[Dict]:
        """
        Get all agents (V1 API - legacy)
        
        Returns:
            List of agent dictionaries
        """
        data = self._make_request('GET', '/agent/all')
        return data.get('agents', [])
    
    # ============ EXECUTION ENDPOINTS ============
    
    def get_all_agent_executions(self, 
                                  limit: int = 100,
                                  offset: int = 0,
                                  start_date: Optional[str] = None,
                                  end_date: Optional[str] = None) -> Dict:
        """
        Get all agent executions
        
        Args:
            limit: Maximum number of results (default 100)
            offset: Pagination offset (default 0)
            start_date: Filter by start date (YYYY-MM-DD)
            end_date: Filter by end date (YYYY-MM-DD)
        
        Returns:
            Dict with executions list and pagination info
        """
        params = {
            'limit': limit,
            'offset': offset
        }
        
        if start_date:
            params['start_date'] = start_date
        if end_date:
            params['end_date'] = end_date
        
        data = self._make_request('GET', '/v2/agent/all_agent_executions', params=params)
        return {
            'executions': data.get('executions', []),
            'total': data.get('total', 0),
            'limit': limit,
            'offset': offset
        }
    
    def get_agent_executions(self, 
                            agent_id: str,
                            limit: int = 100,
                            offset: int = 0,
                            start_date: Optional[str] = None,
                            end_date: Optional[str] = None) -> Dict:
        """
        Get executions for specific agent
        
        Args:
            agent_id: Agent UUID
            limit: Maximum number of results
            offset: Pagination offset
            start_date: Filter by start date (YYYY-MM-DD)
            end_date: Filter by end date (YYYY-MM-DD)
        
        Returns:
            Dict with executions list and pagination info
        """
        params = {
            'limit': limit,
            'offset': offset
        }
        
        if start_date:
            params['start_date'] = start_date
        if end_date:
            params['end_date'] = end_date
        
        data = self._make_request('GET', f'/v2/agent/{agent_id}/executions', params=params)
        return {
            'executions': data.get('executions', []),
            'total': data.get('total', 0),
            'limit': limit,
            'offset': offset
        }
    
    # ============ KNOWLEDGE BASE ENDPOINTS ============
    
    def list_knowledge_bases(self) -> List[Dict]:
        """
        Get all knowledge bases
        
        Returns:
            List of knowledge base dictionaries
        """
        data = self._make_request('GET', '/knowledgebase/all')
        return data.get('knowledgebases', [])
    
    def get_knowledge_base(self, kb_id: str) -> Dict:
        """
        Get specific knowledge base by ID
        
        Args:
            kb_id: Knowledge base UUID
        
        Returns:
            Knowledge base dictionary
        """
        data = self._make_request('GET', f'/knowledgebase/{kb_id}')
        return data.get('knowledgebase', {})
    
    # ============ VOICE ENDPOINTS ============
    
    def list_voices(self) -> List[Dict]:
        """
        Get all available voices
        
        Returns:
            List of voice dictionaries
        """
        data = self._make_request('GET', '/voice/all')
        return data.get('voices', [])
    
    # ============ USER ENDPOINTS ============
    
    def get_user_info(self) -> Dict:
        """
        Get current user information
        
        Returns:
            User info dictionary
        """
        data = self._make_request('GET', '/user/info')
        return data.get('user', {})
    
    # ============ STATISTICS & ANALYTICS ============
    
    def calculate_agent_stats(self, agent_id: str, executions: List[Dict]) -> Dict:
        """
        Calculate statistics for an agent from its executions
        
        Args:
            agent_id: Agent UUID
            executions: List of execution dictionaries
        
        Returns:
            Stats dictionary
        """
        if not executions:
            return {
                'total_executions': 0,
                'executions_today': 0,
                'executions_this_week': 0,
                'executions_this_month': 0,
                'avg_duration': 0,
                'total_duration': 0,
                'total_cost': 0,
                'success_rate': 0,
            }
        
        now = datetime.utcnow()
        today = now.date()
        week_ago = now - timedelta(days=7)
        month_ago = now - timedelta(days=30)
        
        total_executions = len(executions)
        executions_today = 0
        executions_this_week = 0
        executions_this_month = 0
        total_duration = 0
        total_cost = 0
        successful_executions = 0
        
        for execution in executions:
            # Parse created_at
            try:
                created_at = datetime.fromisoformat(execution.get('created_at', '').replace('Z', '+00:00'))
            except:
                continue
            
            # Count by time period
            if created_at.date() == today:
                executions_today += 1
            if created_at >= week_ago:
                executions_this_week += 1
            if created_at >= month_ago:
                executions_this_month += 1
            
            # Duration (in seconds)
            duration = execution.get('duration', 0)
            if isinstance(duration, (int, float)):
                total_duration += duration
            
            # Cost
            cost = execution.get('cost', 0)
            if isinstance(cost, (int, float)):
                total_cost += cost
            
            # Success tracking
            status = execution.get('status', '').lower()
            if status in ['completed', 'success', 'successful']:
                successful_executions += 1
        
        avg_duration = total_duration / total_executions if total_executions > 0 else 0
        success_rate = (successful_executions / total_executions * 100) if total_executions > 0 else 0
        
        return {
            'total_executions': total_executions,
            'executions_today': executions_today,
            'executions_this_week': executions_this_week,
            'executions_this_month': executions_this_month,
            'avg_duration': round(avg_duration, 2),
            'total_duration': round(total_duration, 2),
            'total_cost': round(total_cost, 2),
            'success_rate': round(success_rate, 2),
        }
    
    def get_dashboard_stats(self, agent_ids: List[str]) -> Dict:
        """
        Calculate overall dashboard statistics for multiple agents
        
        Args:
            agent_ids: List of agent UUIDs
        
        Returns:
            Aggregated stats dictionary
        """
        if not agent_ids:
            return {
                'total_agents': 0,
                'active_agents': 0,
                'executions_today': 0,
                'executions_this_month': 0,
                'total_executions': 0,
                'avg_duration': 0,
                'total_cost_today': 0,
                'total_cost_this_month': 0,
                'success_rate': 0,
            }
        
        # Fetch all agents
        try:
            all_agents = self.list_agents()
        except:
            all_agents = []
        
        # Filter to user's agents
        user_agents = [agent for agent in all_agents if agent.get('id') in agent_ids]
        
        # Count active agents (processed status)
        active_agents = sum(1 for agent in user_agents if agent.get('agent_status') == 'processed')
        
        # Fetch executions for all agents
        now = datetime.utcnow()
        today = now.date()
        month_ago = now - timedelta(days=30)
        
        total_executions_count = 0
        executions_today_count = 0
        executions_this_month_count = 0
        total_duration_sum = 0
        total_cost_today_sum = 0
        total_cost_this_month_sum = 0
        successful_count = 0
        
        try:
            all_executions_data = self.get_all_agent_executions(limit=1000)
            all_executions = all_executions_data.get('executions', [])
            
            # Filter to user's agents' executions
            user_executions = [
                exec for exec in all_executions 
                if exec.get('agent_id') in agent_ids
            ]
            
            for execution in user_executions:
                total_executions_count += 1
                
                # Parse created_at
                try:
                    created_at = datetime.fromisoformat(execution.get('created_at', '').replace('Z', '+00:00'))
                except:
                    continue
                
                # Duration
                duration = execution.get('duration', 0)
                if isinstance(duration, (int, float)):
                    total_duration_sum += duration
                
                # Cost
                cost = execution.get('cost', 0)
                if isinstance(cost, (int, float)):
                    if created_at >= month_ago:
                        total_cost_this_month_sum += cost
                    if created_at.date() == today:
                        total_cost_today_sum += cost
                
                # Count by period
                if created_at.date() == today:
                    executions_today_count += 1
                if created_at >= month_ago:
                    executions_this_month_count += 1
                
                # Success
                status = execution.get('status', '').lower()
                if status in ['completed', 'success', 'successful']:
                    successful_count += 1
        except:
            pass  # If executions API fails, return zeros
        
        avg_duration = total_duration_sum / total_executions_count if total_executions_count > 0 else 0
        success_rate = (successful_count / total_executions_count * 100) if total_executions_count > 0 else 0
        
        return {
            'total_agents': len(agent_ids),
            'active_agents': active_agents,
            'executions_today': executions_today_count,
            'executions_this_month': executions_this_month_count,
            'total_executions': total_executions_count,
            'avg_duration': round(avg_duration, 2),
            'total_cost_today': round(total_cost_today_sum, 2),
            'total_cost_this_month': round(total_cost_this_month_sum, 2),
            'success_rate': round(success_rate, 2),
        }


# Singleton instance
_bolna_service = None

def get_bolna_service() -> BolnaService:
    """Get or create Bolna service singleton"""
    global _bolna_service
    if _bolna_service is None:
        _bolna_service = BolnaService()
    return _bolna_service


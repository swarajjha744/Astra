/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Bento and Accordion Showcase
export interface FeatureItem {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  stats?: string;
  tags: string[];
}

// Pricing Types
export interface PricingTier {
  id: string;
  name: string;
  basePriceUSD: number;
  description: string;
  features: string[];
  cta: string;
}

// Student Task Management
export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: 'low' | 'medium' | 'high' | 'cosmic';
  dueDate: string; // YYYY-MM-DD
  status: 'todo' | 'in_progress' | 'completed';
  pomodoros: number; // estimated or completed
}

// Collaborative Study Groups
export interface StudyRoom {
  id: string;
  name: string;
  topic: string;
  membersOnline: number;
  activeUsers: string[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

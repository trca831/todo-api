package org.tracy.todoapi;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
public class TeamController {

        private final List<Team> teams = new CopyOnWriteArrayList<>();

        @GetMapping("/players")
        public Player[] getPlayers() {
            return Players.load();
        }
        @GetMapping("/teams")
        public List<Team> getTeams() {
            return teams;
        }

        @PostMapping("/teams")
        public Team createTeam(@RequestParam("teamName") String teamName,
                               @RequestParam("coachName") String coachName) {
            Team team = new Team(teamName, coachName);
            teams.add(team);
            return team;

        }

        @GetMapping("/teams/by-name")
        public Team chooseTeam(@RequestParam("teamName") String teamName) {
            for (Team currentTeam : teams) {
                if (currentTeam.getTeamName().equals(teamName)) {
                    return currentTeam;

                }
            }
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Team not found");
        }

    }

